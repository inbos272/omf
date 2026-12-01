// Online server address (the deployed Cloudflare Worker). Leave it empty to disable Casual and
// Ranked; AI races always work offline.
window.SKY_SERVER_URL = 'https://sky-tower.polar-dino-entertainment.workers.dev';

// Ads. See README "광고 (AdMob) 연동". Until a provider is set up, 'placeholder' shows a stand-in
// ad screen so every ad button already works.
window.SKY_ADS = {
  provider: 'admob', // 'placeholder' | 'admob' (Capacitor app) | 'h5' (web / PWA / TWA)
  admob: {
    // Real AdMob unit IDs. Keep testing: true while developing; set testing: false only for release.
    rewardedId: 'ca-app-pub-3940256099942544/5224354917',
interstitialId: 'ca-app-pub-3940256099942544/1033173712',
    testing: true,
    // Set to true (with testing: true) to try the European consent window from anywhere.
    consentTestEEA: false,
  },
  h5: {
    client: '', // your AdSense publisher id, e.g. 'ca-pub-1234567890123456'
    testing: true,
  },
};
