/**
 * analytics/track.js — Lightweight Outbound Store & Conversion Tracker
 * Tracks Amazon, ElevenReader, Google Play clicks & currency selection via Google Tag / dataLayer
 */
(function () {
  function sendEvent(eventName, params) {
    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, params);
    } else {
      window.dataLayer.push(Object.assign({ event: eventName }, params));
    }
  }

  document.addEventListener('click', function (e) {
    var link = e.target.closest('a[href]');
    if (!link) return;

    var href = link.href || '';
    var store = null;
    if (href.indexOf('amazon.com') !== -1 || href.indexOf('amazon.in') !== -1) {
      store = href.indexOf('amazon.in') !== -1 ? 'amazon_in' : 'amazon_com';
    } else if (href.indexOf('elevenreader.io') !== -1) {
      store = 'elevenreader';
    } else if (href.indexOf('play.google.com') !== -1) {
      store = href.indexOf('audiobooks') !== -1 ? 'google_play_audio' : 'google_play_books';
    }

    if (store) {
      sendEvent('outbound_store_click', {
        store_name: store,
        link_url: href,
        page_path: window.location.pathname,
        currency: (function () {
          try { return localStorage.getItem('somatic_currency') || 'auto'; } catch (err) { return 'auto'; }
        })()
      });
    }
  }, true);
})();
