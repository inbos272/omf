// Ads facade. The game only calls Ads.rewarded(placement) and Ads.interstitial(placement).
// Providers (window.SKY_ADS.provider in config.js):
//   'admob'       — native app built with Capacitor + @capacitor-community/admob
//   'h5'          — web / PWA / TWA: Google H5 Games Ads (AdSense Ad Placement API)
//   'placeholder' — default until ads are connected: an in-game stand-in screen
// Any provider that is missing or fails falls back to the placeholder, so buttons always work.
(function () {
  'use strict';
  const S = window.SKY;
  const t = (k, v) => S.t(k, v);
  const cfg = () => window.SKY_ADS || { provider: 'placeholder' };
  const admob = () => window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.AdMob;

  // The game's own music and effects pause while an ad is on screen.
  function quiet(on) {
    const a = S.game && S.game.audio;
    if (!a) return;
    if (on) a.suspend();
    else if (!document.hidden) a.resume();
  }

  function placeholder(reward) {
    return new Promise((resolve) => {
      const box = document.getElementById('adScreen');
      const timer = document.getElementById('adTimer');
      const btn = document.getElementById('btnAdClose');
      let left = reward ? 5 : 3;
      btn.textContent = reward ? t('ad.claim') : t('ad.close');
      btn.disabled = true;
      timer.textContent = t('ad.wait', { s: left });
      box.classList.remove('hidden');
      const iv = setInterval(() => {
        left--;
        if (left > 0) { timer.textContent = t('ad.wait', { s: left }); return; }
        clearInterval(iv);
        timer.textContent = '';
        btn.disabled = false;
      }, 1000);
      btn.onclick = () => {
        if (btn.disabled) return;
        box.classList.add('hidden');
        resolve(reward);
      };
    });
  }

  function loadH5(client) {
    if (document.getElementById('h5ads')) return;
    const s = document.createElement('script');
    s.id = 'h5ads';
    s.async = true;
    s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(client);
    s.crossOrigin = 'anonymous';
    s.dataset.adFrequencyHint = '30s';
    if (cfg().h5.testing) s.dataset.adbreakTest = 'on';
    document.head.appendChild(s);
    window.adsbygoogle = window.adsbygoogle || [];
    window.adBreak = window.adConfig = function (o) { window.adsbygoogle.push(o); };
    window.adConfig({ preloadAdBreaks: 'on', sound: 'on' });
  }

  const Ads = {
    provider: 'placeholder',
    busy: false,
    ready: false,          // AdMob: consent handled and the ads SDK started
    privacyOptions: false, // true where the law needs an "ad privacy settings" button
    _setup: null,
    _consentReset: false,

    async init() {
      const c = cfg();
      try {
        if (c.provider === 'admob' && admob()) {
          this.provider = 'admob';
          await this._prepare();
        } else if (c.provider === 'h5' && c.h5 && c.h5.client) {
          loadH5(c.h5.client);
          this.provider = 'h5';
        }
      } catch (e) {
        this.provider = 'placeholder';
      }
    },

    // AdMob start-up: consent first, then the ads SDK. Resolves true once ads may be requested.
    // A failure (offline on first launch, for example) is tried again at the next rewarded ad.
    _prepare() {
      if (this.ready) return Promise.resolve(true);
      if (!this._setup) this._setup = this._startAdmob().finally(() => { this._setup = null; });
      return this._setup;
    },

    async _startAdmob() {
      const A = admob(), c = cfg().admob || {};
      try {
        const info = await this._gatherConsent(A, c);
        this.privacyOptions = info.privacyOptionsRequirementStatus === 'REQUIRED';
        if (!info.canRequestAds) return false;
        await A.initialize({ initializeForTesting: !!c.testing });
        this.ready = true;
        return true;
      } catch (e) {
        return false;
      }
    },

    // Google's consent SDK (UMP). The consent window appears only for players who need it (EEA, UK,
    // Switzerland …) and only until they have answered.
    async _gatherConsent(A, c) {
      const options = {};
      // Testing only: behave as if the device were in Europe and ask again on every launch.
      if (c.testing && c.consentTestEEA) {
        options.debugGeography = 1;
        if (!this._consentReset) { this._consentReset = true; await A.resetConsentInfo(); }
      }
      let info = {};
      // Either step can fail without a network; an answer from an earlier launch may still count.
      try { info = Object.assign(info, await A.requestConsentInfo(options)); } catch (e) { /* see above */ }
      try { info = Object.assign(info, await A.showConsentForm()); } catch (e) { /* see above */ }
      return info;
    },

    // Settings button: change or withdraw the ad consent. false if the window couldn't be opened.
    async showPrivacyOptions() {
      const A = admob();
      if (!A) return false;
      try {
        await A.showPrivacyOptionsForm();
        return true;
      } catch (e) {
        return false;
      }
    },

    // Resolves true only if the player watched the ad through (reward earned).
    async rewarded(placement) {
      if (this.busy) return false;
      this.busy = true;
      quiet(true);
      try {
        if (this.provider === 'admob') {
          // Not started yet: try now, but never leave the button hanging.
          if (!this.ready && !(await Promise.race([this._prepare(), new Promise((r) => setTimeout(r, 8000, false))]))) return false;
          return await this._admobRewarded();
        }
        if (this.provider === 'h5') return await this._h5('reward', placement);
        return await placeholder(true);
      } catch (e) {
        return false;
      } finally {
        this.busy = false;
        quiet(false);
      }
    },

    async interstitial(placement) {
      if (this.busy) return;
      this.busy = true;
      quiet(true);
      try {
        // Between games, skip silently if ads haven't started: no consent window or wait here.
        if (this.provider === 'admob') { if (this.ready) await this._admobInterstitial(); }
        else if (this.provider === 'h5') await this._h5('next', placement);
        else await placeholder(false);
      } catch (e) {
        /* no ad available: carry on */
      } finally {
        this.busy = false;
        quiet(false);
      }
    },

    // @capacitor-community/admob: resolve when the ad is closed (or fails), never hang the game.
    _admobRewarded() {
      const A = admob(), c = cfg().admob;
      return new Promise(async (resolve) => {
        let earned = false, finished = false;
        const subs = [];
        const done = () => {
          if (finished) return;
          finished = true;
          clearTimeout(guard);
          subs.forEach((h) => h && h.remove && h.remove());
          resolve(earned);
        };
        const guard = setTimeout(done, 120000);
        subs.push(await A.addListener('onRewardedVideoAdReward', () => { earned = true; }));
        subs.push(await A.addListener('onRewardedVideoAdDismissed', done));
        subs.push(await A.addListener('onRewardedVideoAdFailedToShow', done));
        subs.push(await A.addListener('onRewardedVideoAdFailedToLoad', done));
        try {
          await A.prepareRewardVideoAd({ adId: c.rewardedId, isTesting: !!c.testing });
          await A.showRewardVideoAd();
        } catch (e) {
          done();
        }
      });
    },

    _admobInterstitial() {
      const A = admob(), c = cfg().admob;
      return new Promise(async (resolve) => {
        let finished = false;
        const subs = [];
        const done = () => {
          if (finished) return;
          finished = true;
          clearTimeout(guard);
          subs.forEach((h) => h && h.remove && h.remove());
          resolve();
        };
        const guard = setTimeout(done, 60000);
        subs.push(await A.addListener('interstitialAdDismissed', done));
        subs.push(await A.addListener('interstitialAdFailedToShow', done));
        subs.push(await A.addListener('interstitialAdFailedToLoad', done));
        try {
          await A.prepareInterstitial({ adId: c.interstitialId, isTesting: !!c.testing });
          await A.showInterstitial();
        } catch (e) {
          done();
        }
      });
    },

    _h5(type, name) {
      return new Promise((resolve) => {
        let earned = false;
        const o = { type, name, adBreakDone: () => resolve(type === 'reward' ? earned : true) };
        if (type === 'reward') {
          o.beforeReward = (showAdFn) => showAdFn();
          o.adViewed = () => { earned = true; };
          o.adDismissed = () => { earned = false; };
        }
        window.adBreak(o);
      });
    },
  };
  S.Ads = Ads;
})();
