// Sky Tower — tuning constants and content tables.
(function () {
  'use strict';
  const S = (window.SKY = window.SKY || {});
  const hex = (h) => [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];
  S.hex = hex;
  S.TAU = Math.PI * 2;

  const R = 7;
  // World units and seconds. The tower is a cylinder: gameplay is 2D (arc, height).
  S.CFG = {
    R,
    CIRC: S.TAU * R,
    DT: 1 / 120,
    RUN: 10,
    ACCEL: 120,
    DECEL: 140,
    AIR_ACCEL: 75,
    AIR_DECEL: 22,
    ICE_ACCEL: 20,
    ICE_DECEL: 5,
    GRAV_UP: 44,
    GRAV_CUT: 120,
    GRAV_DOWN: 66,
    GRAV_APEX: 0.55,
    APEX_V: 3,
    JUMP_V: 18.5,
    PAD_V: 27,
    MAX_FALL: 34,
    COYOTE: 0.1,
    BUFFER: 0.13,
    LAND_SLOP: 0.6,     // matches the character's visible width, so a body that looks on the edge lands
    LEDGE_UP: 0.85,   // whole slab thickness: feet inside the platform at the peak get lifted onto it
    LEDGE_VY: -10,    // only while just past the jump's peak, not while dropping fast
    MAX_DY: 3.15,
    REACH_MARGIN: 0.62,
    BOOST_T: 2.4,
    BOOST_MUL: 1.5,
    RESPAWN: 3.2,
    LAVA_START: -13,
    LAVA_V0: 1.3,
    LAVA_VMAX: 3.6,
    LAVA_TAU: 80,
    LAVA_RUB: 24,
    LAVA_SLOW: 0.25,
    BEACON_SLOW_T: 3.5,
    ENV_SLOW_T: 5,
  };

  S.ENVS = [
    {
      id: 'sky', name: '하늘 섬', en: 'SKY ISLANDS', from: 0,
      top: hex(0x1f78ea), mid: hex(0x74c5ff), hor: hex(0xe6f7ff), sun: hex(0xfff3c4), fog: hex(0xc6e9ff),
      hemiS: hex(0xc9e6ff), hemiG: hex(0x8fa58e), light: [1.0, 0.95, 0.82], colA: hex(0xf2e7d2), colB: hex(0xd9c6a5),
      stars: 0, fogR: [55, 230], amb: 'wisp',
    },
    {
      id: 'desert', name: '사막 하늘', en: 'DESERT SKIES', from: 50,
      top: hex(0x2c74a6), mid: hex(0xf0b268), hor: hex(0xffe6b5), sun: hex(0xfff0b0), fog: hex(0xf6d6a0),
      hemiS: hex(0xffe4bb), hemiG: hex(0xb07f4f), light: [1.05, 0.88, 0.64], colA: hex(0xe3b67e), colB: hex(0xc4895a),
      stars: 0, fogR: [50, 210], amb: 'sand',
    },
    {
      id: 'frozen', name: '얼어붙은 산맥', en: 'FROZEN MOUNTAINS', from: 100,
      top: hex(0x345394), mid: hex(0x9cc4ea), hor: hex(0xf1f8ff), sun: hex(0xeaf6ff), fog: hex(0xd8eafb),
      hemiS: hex(0xdcecff), hemiG: hex(0x8a9fbd), light: [0.92, 0.96, 1.05], colA: hex(0xbcd6ee), colB: hex(0x89a9cd),
      stars: 0.08, fogR: [45, 200], amb: 'snow',
    },
    {
      id: 'volcano', name: '화산 지대', en: 'VOLCANIC WORLD', from: 200,
      top: hex(0x1a0a1d), mid: hex(0x62202a), hor: hex(0xe25a2c), sun: hex(0xffa35e), fog: hex(0x6d2a27),
      hemiS: hex(0xb06a62), hemiG: hex(0xa8392a), light: [1.0, 0.68, 0.5], colA: hex(0x4c3a3e), colB: hex(0x2f2429),
      stars: 0.1, fogR: [40, 190], amb: 'ember',
    },
    {
      id: 'space', name: '우주 공간', en: 'OUTER SPACE', from: 300,
      top: hex(0x03030d), mid: hex(0x0d0a2a), hor: hex(0x2b1d63), sun: hex(0xdfe6ff), fog: hex(0x120f36),
      hemiS: hex(0x8f9cdf), hemiG: hex(0x3a2b6f), light: [0.95, 0.96, 1.12], colA: hex(0x3a3f70), colB: hex(0x24274f),
      stars: 1, fogR: [70, 280], amb: 'dust',
    },
    {
      id: 'hell', name: '지옥', en: 'INFERNO', from: 400,
      top: hex(0x120004), mid: hex(0x4a0808), hor: hex(0xff3b1a), sun: hex(0xff6a2a), fog: hex(0x3a0606),
      hemiS: hex(0xa03020), hemiG: hex(0xff4010), light: [1.1, 0.55, 0.42], colA: hex(0x3a1414), colB: hex(0x1e0a0a),
      stars: 0.05, fogR: [35, 170], amb: 'ash',
    },
    {
      id: 'heaven', name: '천국', en: 'HEAVEN', from: 500,
      top: hex(0x8fc8ff), mid: hex(0xfff2d8), hor: hex(0xffffff), sun: hex(0xfffbe0), fog: hex(0xfff4e2),
      hemiS: hex(0xfffaf0), hemiG: hex(0xf3d9a8), light: [1.12, 1.05, 0.9], colA: hex(0xfff6e6), colB: hex(0xf0dcb0),
      stars: 0, fogR: [60, 260], amb: 'feather',
    },
    {
      id: 'purgatory', name: '연옥', en: 'PURGATORY', from: 2000,
      top: hex(0x1c1a24), mid: hex(0x4b4656), hor: hex(0xa89a8a), sun: hex(0xd9c3a0), fog: hex(0x58525e),
      hemiS: hex(0x9a92a6), hemiG: hex(0x5a4a44), light: [0.92, 0.86, 0.8], colA: hex(0x6b6470), colB: hex(0x45404c),
      stars: 0.15, fogR: [30, 150], amb: 'smoke',
    },
    {
      id: 'end', name: '세상의 끝', en: "WORLD'S END", from: 5000,
      top: hex(0x000000), mid: hex(0x07021a), hor: hex(0x3d0f6e), sun: hex(0xb9f4ff), fog: hex(0x0a0420),
      hemiS: hex(0x6f5fd6), hemiG: hex(0x1a0f3a), light: [0.85, 0.92, 1.2], colA: hex(0x231a44), colB: hex(0x0f0a24),
      stars: 1.4, fogR: [80, 320], amb: 'void',
    },
  ];
  // Every 500 floors the tower gets markedly harder (layout and lava). 0 below floor 500.
  S.stepOf = (floor) => Math.floor(Math.max(0, floor) / 500);
  S.NO_POWER_FLOOR = 5000; // at World's End every character ability stops working
  S.envFor = (floor) => {
    let i = 0;
    for (let k = 0; k < S.ENVS.length; k++) if (floor >= S.ENVS[k].from) i = k;
    return i;
  };

  // Skins. shape: round | cube | tall | blob
  const sk = (id, name, rarity, price, shape, body, belly, acc, accCol, trail, extra) =>
    Object.assign({ id, name, rarity, price, shape, body: hex(body), belly: hex(belly), acc, accCol: hex(accCol), trail: hex(trail) }, extra || {});
  const P = { c: 700, r: 1800, e: 4000, l: 9000 };
  S.SKINS = [
    sk('default', '콩이', 'c', 0, 'round', 0xffc93c, 0xfff0b8, 'none', 0, 0xffe27a),
    sk('mint', '민트콩', 'c', P.c, 'round', 0x4fd8b4, 0xcdf8ea, 'cap', 0xff6b6b, 0x8ff0d4),
    sk('coral', '산호', 'c', P.c, 'round', 0xff7f6e, 0xffdcd4, 'bow', 0xfff1a8, 0xffb09e),
    sk('skyblue', '소라', 'c', P.c, 'round', 0x62b6ff, 0xdcefff, 'antenna', 0xffd23f, 0xa6d6ff),
    sk('grape', '포도', 'c', P.c, 'blob', 0x9a6cf0, 0xe5d9ff, 'leaf', 0x62c462, 0xc7aeff),
    sk('lime', '라임', 'c', P.c, 'tall', 0xa8e04a, 0xeaf9c4, 'leaf', 0x3f9e4d, 0xd2f28d),
    sk('peach', '복숭아', 'c', P.c, 'round', 0xffb3a7, 0xfff0ea, 'ears', 0xff8f85, 0xffd3cb),
    sk('cocoa', '코코아', 'c', P.c, 'cube', 0x9a6a4a, 0xe2c6a8, 'cap', 0x3f7fd9, 0xcfa98a),
    sk('bot', '철이', 'r', P.r, 'cube', 0xa9b8c9, 0xe6eef6, 'antenna', 0xff5a5a, 0x9fe8ff, { visor: 0x35e6ff }),
    sk('frog', '개굴', 'r', P.r, 'blob', 0x63c74d, 0xe6f7c2, 'ears', 0x63c74d, 0xa8e796),
    sk('cat', '치즈냥', 'r', P.r, 'round', 0xffa94d, 0xffe9cf, 'cat', 0xff8c2b, 0xffcf96),
    sk('bunny', '토순이', 'r', P.r, 'tall', 0xf6eee6, 0xffffff, 'bunny', 0xffb7c8, 0xffffff),
    sk('penguin', '펭수리', 'r', P.r, 'tall', 0x34405c, 0xf5f7fb, 'none', 0, 0xbfd2f2),
    sk('heli', '콥터', 'r', P.r, 'round', 0x38c6d9, 0xd1f5fa, 'propeller', 0xff5d73, 0x9ae8f3),
    sk('wizard', '마법콩', 'r', P.r, 'round', 0x6a7bf2, 0xd9defe, 'wizard', 0x3a2f8f, 0xb8a3ff),
    sk('party', '파티콩', 'r', P.r, 'blob', 0xff71b8, 0xffdcef, 'party', 0x45d6c6, 0xffa5d6),
    sk('knight', '기사단장', 'e', P.e, 'cube', 0x8f9cb3, 0xcdd7e6, 'helmet', 0xe64b4b, 0xdfe7f3, { visor: 0x1b2230 }),
    sk('king', '임금님', 'e', P.e, 'round', 0xd9414f, 0xffd8c4, 'crown', 0xffc933, 0xffdc73),
    sk('devil', '꼬마악마', 'e', P.e, 'round', 0xb5243f, 0xf58ba0, 'horns', 0x2e1a24, 0xff5a5a),
    sk('angel', '천사', 'e', P.e, 'round', 0xfff7ea, 0xffffff, 'halo', 0xffd94f, 0xfff0a8),
    sk('ninja', '그림자', 'e', P.e, 'cube', 0x2a2d3e, 0x3e4259, 'band', 0xe0334a, 0x7c86b5, { visor: 0xf2f2f2 }),
    sk('alien', '외계콩', 'e', P.e, 'tall', 0x7df2a0, 0xd5fddd, 'antenna2', 0xc66bff, 0xb7ffc9, { em: 0.15 }),
    sk('ghost', '둥실이', 'e', P.e, 'blob', 0xe6ecff, 0xffffff, 'halo', 0x9fb4ff, 0xc9d6ff, { em: 0.4 }),
    sk('flame', '불꽃정령', 'l', P.l, 'round', 0xff6a1f, 0xffd65c, 'flame', 0xffa329, 0xff8a1f, { em: 0.65 }),
    sk('galaxy', '은하수', 'l', P.l, 'round', 0x241a5e, 0x5a4bd1, 'halo', 0x7df0ff, 0x9c8bff, { em: 0.3, visor: 0x7df0ff }),
    sk('gold', '황금콩', 'l', P.l, 'round', 0xffc533, 0xffe9a3, 'crown', 0xfff0b0, 0xfff0a0, { gloss: 1, em: 0.14 }),
    sk('panda', '판다', 'r', P.r, 'round', 0xf6f6f2, 0xffffff, 'ears', 0x24242c, 0xdcdcd6, { visor: undefined }),
    sk('pumpkin', '호박', 'r', P.r, 'blob', 0xff8a1f, 0xffc27a, 'leaf', 0x3f9e4d, 0xffb05c),
    sk('astro', '우주비행사', 'e', P.e, 'round', 0xf2f5fa, 0xd5dde8, 'antenna', 0xff5a5a, 0xcfe6ff, { visor: 0x3aa8ff }),
    sk('shark', '상어', 'e', P.e, 'tall', 0x5f86a8, 0xe9f2f8, 'cat', 0x4b6f8f, 0x9cc3e0),
    sk('frost', '서리여우', 'l', P.l, 'round', 0xe8f6ff, 0xffffff, 'cat', 0x8fd8ff, 0xbfeaff, { em: 0.35, gloss: 1 }),
    sk('mecha', '메카콩', 'l', P.l, 'cube', 0x3a4152, 0x9aa6bd, 'antenna2', 0xff3b5c, 0xff8aa0, { visor: 0xff3b5c, gloss: 1, em: 0.1 }),
    sk('nomad', '사막 여행자', 'm', 0, 'round', 0xd9a066, 0xf6dfc0, 'turban', 0xf4f0e6, 0xf2d3a0, { milestone: 50 }),
    sk('yeti', '설산 탐험가', 'm', 0, 'blob', 0xeaf4ff, 0x9fc4ea, 'horns', 0xb3c7dd, 0xd9ecff, { milestone: 100 }),
    sk('golem', '용암 골렘', 'm', 0, 'cube', 0x3a2c30, 0xff7a2e, 'flame', 0xff7a2e, 0xff6a1f, { milestone: 200, em: 0.1, visor: 0xffa329 }),
    sk('lord', '탑의 지배자', 'm', 0, 'tall', 0x18152b, 0xffcf4d, 'crown', 0xffe9a3, 0xffe27a, { milestone: 500, em: 0.25, visor: 0xffe27a, gloss: 1 }),
    sk('warden', '연옥의 파수꾼', 'm', 0, 'tall', 0x5d5868, 0xd9cdb8, 'halo', 0xff8a5c, 0xc9b8a8, { milestone: 2000, em: 0.3, visor: 0xff8a5c }),
  ];

  // Platform themes tint only the normal platforms, so hazards stay readable.
  // p: [stripe frequency, stripe amount, speckle, gloss]  e: edge glow
  const th = (id, name, price, a, b, side, p, e, extra) =>
    Object.assign({ id, name, price, a: hex(a), b: hex(b), side: hex(side), p, e: e || 0 }, extra || {});
  S.THEMES = [
    th('classic', '초원', 0, 0x7ed957, 0x69c74a, 0xa06f49, [2.2, 0.35, 0.3, 0.05]),
    th('cloud', '솜구름', 1300, 0xffffff, 0xe3eefb, 0xcad9ee, [1.4, 0.4, 0.05, 0.1]),
    th('candy', '사탕', 2200, 0xff7fb1, 0xfff2f7, 0xff4f92, [3.4, 1, 0, 0.5]),
    th('wood', '원목', 2200, 0xd9a464, 0xba8245, 0x7b5230, [6.5, 0.55, 0.25, 0.08]),
    th('sand', '사암', 2700, 0xe9c185, 0xd5a367, 0xb37a48, [1.2, 0.3, 0.5, 0.03]),
    th('marble', '대리석', 3600, 0xf4f1ec, 0xd5d0cc, 0xb79656, [5, 0.3, 0.1, 0.8]),
    th('steel', '강철', 4000, 0x98a8ba, 0x7f90a4, 0x4a5868, [4, 0.3, 0.14, 0.9]),
    th('neon', '네온', 5400, 0x24174a, 0x3a2375, 0x120b2c, [3, 0.6, 0, 0.6], 1),
    th('sakura', '벚꽃', 2600, 0xffc4d8, 0xffe8f0, 0xb5677f, [2.6, 0.5, 0.35, 0.15]),
    th('jade', '비취', 3200, 0x3fbf8f, 0x8ee8c4, 0x23705a, [3.6, 0.55, 0.1, 0.7]),
    th('choco', '초콜릿', 3200, 0x7a4a2e, 0xa8683f, 0x4a2a18, [5.5, 0.6, 0.15, 0.35]),
    th('basalt', '화산암', 4200, 0x3a3436, 0x5a4a48, 0x1f1a1c, [2, 0.4, 0.6, 0.2], 0.35),
    th('circuit', '회로', 5000, 0x0f3a3a, 0x14c8a8, 0x08201f, [8, 0.7, 0, 0.6], 0.8),
    th('crystal', '수정', 0, 0xb68bff, 0x7fd8ff, 0x6a48c4, [2.5, 0.75, 0, 1], 0.5, { milestone: 100 }),
    th('gold', '황금', 0, 0xffd257, 0xffe9a3, 0xc08a22, [3, 0.4, 0.12, 1], 0.25, { milestone: 500 }),
    th('void', '공허', 0, 0x120a2e, 0x7a3cff, 0x05020f, [4.5, 0.85, 0.2, 1], 1.4, { milestone: 5000 }),
  ];

  S.MILESTONES = [
    { floor: 25, coins: 200, label: '코인 200' },
    { floor: 50, coins: 500, skin: 'nomad', label: '코인 500 + 사막 여행자' },
    { floor: 100, coins: 1000, skin: 'yeti', theme: 'crystal', label: '코인 1000 + 설산 탐험가 + 수정 발판' },
    { floor: 200, coins: 2500, skin: 'golem', label: '코인 2500 + 용암 골렘' },
    { floor: 500, coins: 8000, skin: 'lord', theme: 'gold', label: '코인 8000 + 탑의 지배자 + 황금 발판' },
    { floor: 2000, coins: 30000, skin: 'warden', label: '코인 30000 + 연옥의 파수꾼' },
    { floor: 5000, coins: 100000, theme: 'void', label: '코인 100000 + 공허 발판' },
  ];

  S.RARITY = {
    c: { name: '일반', col: '#9fd3ff' },
    r: { name: '희귀', col: '#6ee7a8' },
    e: { name: '영웅', col: '#c99bff' },
    l: { name: '전설', col: '#ffc94d' },
    m: { name: '기념', col: '#ff9a62' },
  };

  // ---------- abilities ----------
  // Perks multiply or switch parts of the physics. Higher tiers come from rarer skins.
  S.PERK0 = {
    run: 1, jump: 1, fall: 1, grip: 0, bonus: 1, magnet: 1, fuse: 1, pad: 1, coyote: 1, slop: 0,
    beacon: 1, boost: 1, boostMul: 1.5, coin: 1, boomProof: 0, airJumps: 0, glide: 0, shields: 0, lava: 1,
  };
  const A = (tier, icon, perk) => ({ tier, icon, perk });
  S.ABILITIES = {
    spring: A(1, '🦘', { jump: 1.03 }),
    swift: A(1, '👟', { run: 1.07 }),
    feather: A(1, '🍃', { fall: 0.86 }),
    grip: A(1, '⛸️', { grip: 1 }),
    thrifty: A(1, '💰', { bonus: 1.3 }),
    coiny: A(1, '✨', { magnet: 1.8 }),
    sturdy: A(1, '🧱', { fuse: 1.5 }),
    magnet: A(2, '🧲', { magnet: 3.2 }),
    leap: A(2, '🐸', { jump: 1.06 }),
    bouncy: A(2, '🎈', { pad: 1.3, jump: 1.02 }),
    nimble: A(2, '🐾', { coyote: 2.2, slop: 0.22 }),
    chill: A(2, '❄️', { beacon: 2 }),
    sprinter: A(2, '⚡', { boost: 2, boostMul: 1.65 }),
    lucky: A(2, '🍀', { coin: 1.5 }),
    fireproof: A(2, '🧯', { boomProof: 1, fuse: 1.2 }),
    double: A(3, '✌️', { airJumps: 1 }),
    glide: A(3, '🕊️', { glide: 1 }),
    shield: A(3, '🛡️', { shields: 1 }),
    cool: A(3, '🌬️', { lava: 0.88 }),
    golden: A(3, '💎', { coin: 2 }),
    antigrav: A(3, '🌙', { jump: 1.05, fall: 0.8 }),
    light: A(3, '👻', { fuse: 2.2, grip: 1 }),
    phoenix: A(4, '🔥', { shields: 2, fall: 0.88 }),
    rocket: A(4, '🚀', { airJumps: 2 }),
    frost: A(4, '🧊', { lava: 0.85, grip: 1, fall: 0.85, beacon: 1.5 }),
    mecha: A(4, '🤖', { airJumps: 1, shields: 1, boomProof: 1, run: 1.05 }),
    midas: A(4, '👑', { coin: 2, magnet: 3, bonus: 1.5 }),
    nomad: A(5, '🐪', { run: 1.1, grip: 1, boost: 1.6 }),
    yeti: A(5, '🏔️', { grip: 1, airJumps: 1, lava: 0.92 }),
    golem: A(5, '🌋', { shields: 1, boomProof: 1, fuse: 1.6 }),
    lord: A(5, '🏰', { airJumps: 2, magnet: 3, lava: 0.9 }),
    warden: A(5, '🕯️', { shields: 2, airJumps: 1, lava: 0.88, fuse: 1.5 }),
  };
  S.TIER_RARITY = ['', 'c', 'r', 'e', 'l', 'm'];
  S.perkFor = (id) => Object.assign({}, S.PERK0, id && S.ABILITIES[id] ? S.ABILITIES[id].perk : null);
  const SKIN_AB = {
    mint: 'spring', coral: 'swift', skyblue: 'feather', grape: 'grip', lime: 'thrifty', peach: 'coiny', cocoa: 'sturdy',
    bot: 'magnet', frog: 'leap', cat: 'nimble', bunny: 'bouncy', penguin: 'chill', heli: 'sprinter', wizard: 'lucky', party: 'fireproof',
    knight: 'shield', king: 'golden', devil: 'cool', angel: 'glide', ninja: 'double', alien: 'antigrav', ghost: 'light',
    flame: 'phoenix', galaxy: 'rocket', gold: 'midas', nomad: 'nomad', yeti: 'yeti', golem: 'golem', lord: 'lord', warden: 'warden',
    panda: 'feather', pumpkin: 'bouncy', astro: 'antigrav', shark: 'double', frost: 'frost', mecha: 'mecha',
  };
  S.SKINS.forEach((s) => (s.ab = SKIN_AB[s.id] || null));
  // Abilities that change how a rival moves (economy perks mean nothing to an AI).
  S.AI_ABILITIES = ['spring', 'swift', 'feather', 'grip', 'sturdy', 'magnet', 'leap', 'bouncy', 'nimble', 'sprinter',
    'fireproof', 'double', 'glide', 'shield', 'antigrav', 'light', 'rocket', 'phoenix'];

  // Sky Islands lighting variants so each run's opening looks different.
  S.SKY_VARIANTS = [
    null,
    { top: hex(0x3a4aa0), mid: hex(0xf39a6b), hor: hex(0xffd6a0), sun: hex(0xffcf8a), fog: hex(0xf6c7a0), hemiS: hex(0xffdcc4), hemiG: hex(0x8d6b7c), light: [1.08, 0.84, 0.66] },
    { top: hex(0x4b5cb8), mid: hex(0xc7a6e8), hor: hex(0xffe3f0), sun: hex(0xfff2f6), fog: hex(0xe6d6f3), hemiS: hex(0xf1e3ff), hemiG: hex(0x8f8aa8), light: [1.0, 0.9, 0.96] },
  ];

  // Timer attack: climb as high as possible in 60 seconds (lava still rises). Coins per floor.
  S.TA = { dur: 60, coinsPerFloor: 3 };

  // AI race: 90 seconds, faster lava ramp, coins for placement (1st..5th).
  S.RACE = { dur: 90, ai: 4, v0: 1.7, vmax: 3.5, tau: 45, rewards: [150, 90, 60, 40, 25] };

  // AI race difficulty grows with the player's AI-race wins (and online, with the room's average RP).
  S.aiSkillBand = (level) => {
    const lo = Math.min(0.88, 0.55 + level * 0.04), hi = Math.min(0.995, 0.8 + level * 0.025);
    return { lo, hi, aggro: Math.min(0.85, 0.35 + level * 0.06) };
  };
  // Online races are built and dressed like the Volcanic World (floor 200 difficulty) from the start.
  S.ONLINE_DIFF_BASE = 200;
  S.aiLevelForRp = (rp) => Math.min(8, Math.floor(rp / 300) + 1);

  // Elevator: pay to start a solo run higher up.
  // Every 40 floors up to 240. The first stop can also be reached free with a pass or an ad.
  S.ELEVATOR = [
    { floor: 40, price: 800 }, { floor: 80, price: 1800 }, { floor: 120, price: 3200 },
    { floor: 160, price: 5000 }, { floor: 200, price: 7500 }, { floor: 240, price: 10500 },
  ];
  S.ELEV_FREE = S.ELEVATOR[0].floor; // pass / ad destination (the save still calls the pass "elev30")

  // Online ranks. Placement 1st..5th moves rank points; ranked unlocks after 5 casual wins.
  S.TIERS = [
    { id: 'bronze', rp: 0, col: '#c98b5a' }, { id: 'silver', rp: 300, col: '#c7d2df' },
    { id: 'gold', rp: 700, col: '#ffc93c' }, { id: 'platinum', rp: 1200, col: '#7fe3d6' },
    { id: 'diamond', rp: 1800, col: '#8fb8ff' }, { id: 'master', rp: 2500, col: '#d38bff' },
  ];
  S.tierFor = (rp) => {
    let t = S.TIERS[0];
    for (const x of S.TIERS) if (rp >= x.rp) t = x;
    return t;
  };
  S.RANKED_UNLOCK = 5;
  S.PLACEMENT_GAMES = 5; // ranked placement matches before the first tier (server/src/rules.js)

  // Revive where you fell: higher floors cost more, and each further revive in a run doubles it.
  // Coin revive (once per run): higher floors cost more.
  S.revivePrice = (floor) => Math.round((200 + floor * 25) / 50) * 50;

  // Daily login rewards, one per day; missing a day restarts at day 1.
  S.DAILY = [
    { coins: 300 }, { elev30: 1 }, { coins: 600 }, { revive: 1 },
    { coins: 1000 }, { elev30: 2 }, { coins: 2500, revive: 1 },
  ];

  // Daily missions: three a day (same three for everyone on a given date), scaled to the player's
  // best floor. kind 'max' = best single result today, 'sum' = adds up over the day.
  S.MISSION_POOL = [
    { id: 'climb', kind: 'max', icon: '🏔️', goal: [40, 90, 180], reward: [300, 600, 1200] },
    { id: 'coins', kind: 'sum', icon: '🪙', goal: [60, 150, 300], reward: [250, 500, 900] },
    { id: 'pads', kind: 'sum', icon: '🦘', goal: [10, 25, 50], reward: [250, 450, 800] },
    { id: 'race', kind: 'sum', icon: '🤖', goal: [1, 2, 3], reward: [300, 500, 800] },
    { id: 'win', kind: 'sum', icon: '🥇', goal: [1, 1, 2], reward: [500, 600, 1000] },
    { id: 'ta', kind: 'max', icon: '⏱️', goal: [20, 35, 55], reward: [400, 700, 1200] },
    { id: 'runs', kind: 'sum', icon: '🔁', goal: [3, 5, 8], reward: [200, 350, 600] },
  ];
  S.MISSIONS_PER_DAY = 3;
  S.MISSION_BONUS = { coins: 500, revive: 1 }; // for finishing all three

  // Interstitial ads after this many finished games (random each cycle).
  S.AD_EVERY = [7, 10];

  S.TYPE_HINTS = {
    1: '얼음 발판 — 미끄러워요',
    2: '점프 발판 — 높이 튕겨 올라요',
    3: '무너지는 발판 — 빨리 떠나세요',
    4: '속도 발판 — 잠깐 빨라져요',
    5: '폭발 발판 — 곧 터져요!',
  };
})();
