// Room: one Durable Object per match. It hands out the shared seed and start time, relays
// player snapshots and events between clients, collects results, and settles rank points.
// Physics runs on the clients; one connected human (the "host") also simulates the AI rivals.
//
// Connection trouble is expected on phones (screen lock, Wi-Fi ↔ LTE, tunnels):
//  - A dropped socket is not a forfeit. The player is "away" for up to DC_GRACE_MS and may
//    reconnect with the same token; only after that do they count as having left.
//  - Leaving on purpose ({t:'leave'}) forfeits at once.
//  - If the host stops sending AI updates for HOST_STALL_MS (app in background, slow phone),
//    another connected player is made host, so the AI never stays frozen.
import { aiSkillForRp, orderResults, chooseHost, JOIN_MS, COUNTDOWN_MS, RACE_MS, GRACE_MS, AI_WAIT_MS, DC_GRACE_MS, HOST_STALL_MS } from './rules.js';

const send = (ws, msg) => { try { ws.send(JSON.stringify(msg)); } catch (e) { /* socket already gone */ } };
const toFloor = (v) => (Number.isFinite(+v) ? Math.max(0, Math.floor(+v)) : 0);
const toTime = (v) => (Number.isFinite(+v) ? +v : 1e9);

export class Room {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env;
    this.m = null;
    this.lastAiAt = 0; // in memory only: when the host last sent AI states
  }

  now() { return this.env.NOW ? this.env.NOW() : Date.now(); }

  async meta() {
    if (!this.m) this.m = await this.ctx.storage.get('meta');
    return this.m;
  }

  async save() { await this.ctx.storage.put('meta', this.m); }

  async fetch(req) {
    const url = new URL(req.url);
    if (url.pathname === '/init' && req.method === 'POST') return Response.json(await this.init(await req.json()));
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('expected websocket', { status: 426 });
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    await this.join(server, String(url.searchParams.get('pid') || ''), String(url.searchParams.get('token') || ''));
    return new Response(null, { status: 101, webSocket: client });
  }

  async init(cfg) {
    const roster = cfg.players.map((p, i) => ({ slot: i, ai: false, pid: p.pid, name: p.name, skin: p.skin, ab: p.ab, rp: p.rp, token: p.token }));
    for (let i = 0; i < cfg.ai; i++) {
      const s = aiSkillForRp(cfg.mode === 'ranked' ? cfg.avgRp || 0 : -1, Math.random());
      roster.push({ slot: roster.length, ai: true, skill: s.skill, aggro: s.aggro });
    }
    const now = this.now();
    this.m = { mode: cfg.mode, seed: cfg.seed, roster, startAt: now + JOIN_MS + COUNTDOWN_MS, results: {}, ended: false, host: -1, gone: {} };
    await this.save();
    await this.schedule();
    return { ok: true, slots: roster.length };
  }

  publicRoster() {
    return this.m.roster.map((r) => ({ slot: r.slot, ai: r.ai, name: r.name || null, skin: r.skin || null, ab: r.ab || null, rp: r.rp || 0, skill: r.skill || 0, aggro: r.aggro || 0 }));
  }

  connected() {
    const s = new Set();
    for (const ws of this.ctx.getWebSockets()) {
      const a = ws.deserializeAttachment();
      if (a) s.add(a.slot);
    }
    return s;
  }

  broadcast(msg, except) {
    for (const ws of this.ctx.getWebSockets()) if (ws !== except && ws.deserializeAttachment()) send(ws, msg);
  }

  // exclude: a stalled host to pass over (kept if nobody else is connected).
  async updateHost(exclude) {
    const conn = this.connected();
    if (exclude !== undefined && conn.size > 1) conn.delete(exclude);
    const h = chooseHost(this.m.roster, conn);
    if (h !== this.m.host) {
      this.m.host = h;
      this.lastAiAt = this.now();
      await this.save();
      this.broadcast({ t: 'host', slot: h });
    }
  }

  async join(ws, pid, token) {
    this.ctx.acceptWebSocket(ws);
    const m = await this.meta();
    const r = m && m.roster.find((x) => !x.ai && x.pid === pid && x.token === token);
    const forfeited = r && m.results[r.slot] && m.results[r.slot].dc;
    if (!r || m.ended || forfeited) {
      send(ws, { t: 'error', code: 'room' });
      ws.close(4004, 'unknown room or token');
      return;
    }
    // A reconnect replaces any half-dead socket still open for the same slot.
    for (const other of this.ctx.getWebSockets()) {
      const a = other !== ws && other.deserializeAttachment();
      if (a && a.slot === r.slot) { other.serializeAttachment(null); try { other.close(4001, 'replaced'); } catch (e) { /* gone */ } }
    }
    m.gone = m.gone || {};
    const rejoin = m.gone[r.slot] !== undefined;
    delete m.gone[r.slot];
    ws.serializeAttachment({ slot: r.slot, pid });
    await this.save();
    await this.updateHost();
    send(ws, { t: 'hello', you: r.slot, mode: m.mode, seed: m.seed, startAt: m.startAt, now: this.now(), host: m.host, roster: this.publicRoster(), rejoin });
    this.broadcast({ t: rejoin ? 'back' : 'joined', slot: r.slot }, ws);
    await this.schedule();
  }

  async webSocketMessage(ws, data) {
    // Real messages are a few hundred bytes; anything far bigger is dropped instead of being
    // relayed to every other player (it would only cost them bandwidth and frames).
    if (typeof data !== 'string' || data.length > 4096) return;
    const a = ws.deserializeAttachment();
    const m = await this.meta();
    if (!a || !m || m.ended) return;
    let msg = null;
    try { msg = JSON.parse(data); } catch (e) { return; }
    switch (msg && msg.t) {
      case 'ping':
        send(ws, { t: 'pong', c: msg.c, s: this.now() });
        break;
      case 's':
      case 'ev': {
        // Hot path (~20 msgs/s per player): relay straight away, nothing stored.
        this.broadcast({ ...msg, from: a.slot }, ws);
        // Host gone quiet while AI are still racing: hand the AI to someone who is here.
        const now = this.now();
        if (!this.lastAiAt) this.lastAiAt = now;
        if (msg.t === 's' && a.slot !== m.host && m.host >= 0 && now > m.startAt + 1500 && now - this.lastAiAt > HOST_STALL_MS
          && m.roster.some((r) => r.ai && !m.results[r.slot])) {
          await this.updateHost(m.host);
        }
        break;
      }
      case 'ai':
        if (a.slot !== m.host) break;
        this.lastAiAt = this.now();
        this.broadcast({ ...msg, from: a.slot }, ws);
        // Remember each AI's latest progress: if the host vanishes before reporting, the AI is
        // ranked by what it had actually climbed instead of counting as 0 floors.
        m.lastAi = m.lastAi || {};
        for (const s of msg.list || []) {
          const e = m.roster[s.slot];
          if (e && e.ai) m.lastAi[s.slot] = { floor: toFloor(s.f), floorT: toTime(s.ft) };
        }
        break;
      case 'res': // a player's own final result (sent when they fall or when time runs out)
        if (!m.results[a.slot]) m.results[a.slot] = { floor: toFloor(msg.floor), floorT: toTime(msg.floorT) };
        await this.save();
        await this.settle();
        break;
      case 'aires': // AI results, only from the host, sent as each AI falls
        if (a.slot !== m.host || !Array.isArray(msg.list)) break;
        for (const r of msg.list) {
          const e = m.roster[r.slot];
          if (e && e.ai && !m.results[r.slot]) m.results[r.slot] = { floor: toFloor(r.floor), floorT: toTime(r.floorT) };
        }
        await this.save();
        await this.settle();
        break;
      case 'leave': // quitting on purpose: last place now, no coming back
        if (!m.results[a.slot]) {
          m.results[a.slot] = { dc: true, floor: 0 };
          this.broadcast({ t: 'left', slot: a.slot }, ws);
        }
        ws.serializeAttachment(null);
        try { ws.close(1000, 'left'); } catch (e) { /* gone */ }
        await this.save();
        await this.updateHost();
        await this.settle();
        break;
    }
  }

  complete() {
    return this.m.roster.every((r) => this.m.results[r.slot]);
  }

  // End as soon as nothing can change: every slot reported. Once every human is done only the AI is
  // left: give the host a moment to report them (or end at once if nobody is connected to do it).
  async settle() {
    const m = this.m;
    if (m.ended) return;
    if (this.complete()) return this.finish();
    const humansDone = m.roster.every((r) => r.ai || m.results[r.slot]);
    if (humansDone) {
      if (this.connected().size === 0) return this.finish();
      if (!m.settleAt) { m.settleAt = this.now() + AI_WAIT_MS; await this.save(); }
    }
    await this.schedule();
  }

  // One alarm covers everything still pending: the end of the race, the AI-report wait, and the
  // reconnect deadline of every player who is away.
  async schedule() {
    const m = this.m;
    if (!m || m.ended) return;
    let next = m.startAt + RACE_MS + GRACE_MS;
    if (m.settleAt) next = Math.min(next, m.settleAt);
    for (const s in m.gone || {}) next = Math.min(next, m.gone[s] + DC_GRACE_MS);
    await this.ctx.storage.setAlarm(next);
  }

  async webSocketClose(ws) {
    const a = ws.deserializeAttachment();
    try { ws.serializeAttachment(null); } catch (e) { /* closed sockets may refuse writes */ }
    const m = await this.meta();
    if (!a || !m || m.ended) return;
    // Dropped (not a 'leave'): keep the slot for DC_GRACE_MS so the game can reconnect.
    if (!m.results[a.slot]) {
      m.gone = m.gone || {};
      m.gone[a.slot] = this.now();
      this.broadcast({ t: 'away', slot: a.slot });
    }
    await this.save();
    await this.updateHost();
    await this.settle();
  }

  // Players away longer than the grace period now count as having left (last place).
  async expireAway() {
    const m = this.m, now = this.now();
    let changed = false;
    for (const s in m.gone || {}) {
      if (now - m.gone[s] < DC_GRACE_MS) continue;
      delete m.gone[s];
      if (!m.results[s]) {
        m.results[s] = { dc: true, floor: 0 };
        this.broadcast({ t: 'left', slot: +s });
      }
      changed = true;
    }
    if (changed) await this.save();
    return changed;
  }

  async alarm() {
    const m = await this.meta();
    if (!m || m.ended) return;
    const now = this.now();
    if (await this.expireAway()) {
      await this.settle();
      if (m.ended) return;
    }
    if (now >= m.startAt + RACE_MS + GRACE_MS || (m.settleAt && now >= m.settleAt)) return this.finish();
    await this.schedule();
  }

  async finish() {
    const m = await this.meta();
    if (!m || m.ended) return;
    m.ended = true;
    const last = m.lastAi || {};
    const entries = m.roster.map((r) => ({ slot: r.slot, ...(m.results[r.slot] || (r.ai ? last[r.slot] || { floor: 0 } : { dc: true, floor: 0 })) }));
    const order = orderResults(entries);
    // AI the host never reported (host gone, app killed): their final height is unknown, so no
    // standing can be trusted. The match is void — no wins, no rank points — rather than letting a
    // player who fell (and then refreshed) win against rivals frozen mid-climb.
    m.void = m.roster.some((r) => r.ai && !m.results[r.slot]);
    const humans = [];
    order.forEach((e, i) => {
      const r = m.roster[e.slot];
      if (!r.ai) humans.push({ pid: r.pid, name: r.name, place: i + 1, slot: r.slot });
    });
    let profiles = {};
    if (humans.length && !m.void) {
      // If the ledger can't be reached the race still ends for everyone (standings shown, no
      // rank change) rather than leaving the players waiting for an end that never comes.
      try {
        const stub = this.env.LEDGER.get(this.env.LEDGER.idFromName('global'));
        const res = await stub.fetch('https://ledger/apply', { method: 'POST', body: JSON.stringify({ mode: m.mode, players: humans }) });
        const byPid = await res.json();
        for (const h of humans) if (byPid[h.pid]) profiles[h.slot] = byPid[h.pid];
      } catch (e) {
        profiles = {};
      }
    }
    await this.save();
    const pub = {};
    for (const s in profiles) {
      const p = profiles[s];
      pub[s] = { delta: p.delta, rp: p.rp, tier: p.tier, casualWins: p.casualWins, placed: p.placed, placeN: p.placeN, placedNow: p.placedNow };
    }
    this.broadcast({ t: 'end', void: m.void, order: order.map((e) => ({ slot: e.slot, floor: e.floor || 0, dc: !!e.dc })), profiles: pub });
    for (const ws of this.ctx.getWebSockets()) try { ws.close(1000, 'race over'); } catch (e) { /* already closed */ }
  }
}
