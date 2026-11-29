// Release gate. The game only runs as the Android app (the APK / AAB built with PWABuilder or
// Capacitor) and on a developer's own machine. Opened from a web link, it shows a "see you on
// Google Play on Dec 31" page and nothing else runs (main.js stops when SKY.BLOCKED is set).
//
// How the app is recognized:
//  - Trusted Web Activity (PWABuilder APK/AAB): Android opens the page with
//    document.referrer = "android-app://<package>/". Remembered for the rest of that session.
//  - Capacitor build: window.Capacitor exists.
//  - Development: localhost / 127.0.0.1 / *.localhost / file://
(function () {
  'use strict';
  const S = (window.SKY = window.SKY || {});
  const store = (() => { try { return window.sessionStorage; } catch (e) { return null; } })();
  const host = location.hostname;
  const local = location.protocol === 'file:' || host === 'localhost' || host === '127.0.0.1' || host === '[::1]' || host.endsWith('.localhost');
  const fromApp = String(document.referrer || '').startsWith('android-app://');
  if (fromApp && store) try { store.setItem('st_app', '1'); } catch (e) { /* private mode */ }
  const app = !!window.Capacitor || fromApp || (store && store.getItem('st_app') === '1');
  const forced = /[?&]gatetest\b/.test(location.search); // lets the notice be checked on a dev machine
  S.BLOCKED = forced || !(local || app);
  S.IS_APP = app;
  if (!S.BLOCKED) return;

  const RELEASE = new Date(2026, 11, 31); // 31 Dec 2026, local time
  const lang = String(navigator.language || 'en').toLowerCase();
  const L = lang.startsWith('ko') ? 0 : lang.startsWith('ja') ? 1 : lang.startsWith('zh') ? 2 : lang.startsWith('es') ? 3 : 4;
  const T = {
    title: ['12월 31일, Google Play에서 만나요', '12月31日、Google Playで会いましょう', '12月31日，Google Play 见', 'Nos vemos el 31 de diciembre en Google Play', 'See you on Google Play on December 31'][L],
    sub: ['Sky Tower는 Android 앱으로 출시돼요. 조금만 기다려 주세요!', 'Sky Tower は Android アプリとして登場します。もう少しお待ちください！', 'Sky Tower 将以 Android 应用上线，敬请期待！', 'Sky Tower llegará como app de Android. ¡Ya falta poco!', 'Sky Tower is launching as an Android app. Not long now!'][L],
    days: ['D-{n}', 'あと{n}日', '还有{n}天', 'Faltan {n} días', '{n} days to go'][L],
    today: ['오늘 출시!', '本日リリース！', '今天上线！', '¡Hoy es el día!', 'Out today!'][L],
  };
  const dayMs = 86400000;
  const left = Math.ceil((RELEASE - new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate())) / dayMs);

  const show = () => {
    document.title = 'Sky Tower — Google Play 12.31';
    document.body.className = 'gated';
    document.documentElement.style.overflow = 'auto';
    document.body.innerHTML =
      '<main class="gate">' +
      '<img class="gate-logo" src="img/polar-dino.png" alt="Polar Dino Entertainment" width="132" height="132">' +
      '<p class="gate-studio">POLAR DINO <span>ENTERTAINMENT</span></p>' +
      '<h1 class="gate-game">SKY TOWER</h1>' +
      '<p class="gate-title"></p><p class="gate-sub"></p><p class="gate-d"></p>' +
      // Plain text only: Google's own Play logo/badge may be used only in its official form.
      '<div class="gate-play"><span>Google Play · 2026.12.31</span></div>' +
      '</main>';
    document.querySelector('.gate-title').textContent = T.title;
    document.querySelector('.gate-sub').textContent = T.sub;
    document.querySelector('.gate-d').textContent = left > 0 ? T.days.replace('{n}', left) : T.today;
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show);
  else show();
  // Keep the offline worker registered so store tooling (PWABuilder) still sees an installable app.
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
