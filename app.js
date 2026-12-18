import { WalkLogApp } from './js/WalkLogApp.js?ommetje-total-duration-1';

// Start pas wanneer alle formulier- en tabelonderdelen in de HTML bestaan.
document.addEventListener('DOMContentLoaded', () => {
  new WalkLogApp();
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./service-worker.js').catch(() => {
      // De app blijft ook zonder service worker volledig bruikbaar.
    });
  });
}
