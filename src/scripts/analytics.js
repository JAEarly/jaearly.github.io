const SITE_CODE = 'https://jaearly.goatcounter.com/count';

let ready = false;
let pendingPageview = null;

const script = document.createElement('script');
script.async = true;
script.src = '//gc.zgo.at/count.js';
script.dataset.goatcounter = SITE_CODE;
script.dataset.goatcounterSettings = JSON.stringify({ no_onload: true });
script.onload = () => {
  ready = true;
  if (pendingPageview) {
    pendingPageview();
    pendingPageview = null;
  }
};
document.head.appendChild(script);

let lastPath = null;
function firePageview() {
  const path = location.pathname + location.search + location.hash;
  if (path === lastPath) return;
  const send = () => {
    lastPath = path;
    window.goatcounter?.count?.({ path });
  };
  if (ready) send();
  else pendingPageview = send;
}

// SPA route changes go through pushState/replaceState (React Router, etc.)
// or a popstate/astro:page-load event, depending on the framework in use.
['pushState', 'replaceState'].forEach((fn) => {
  const original = history[fn];
  history[fn] = function (...args) {
    const result = original.apply(this, args);
    firePageview();
    return result;
  };
});
window.addEventListener('popstate', firePageview);
document.addEventListener('astro:page-load', firePageview);

if (document.readyState !== 'loading') {
  firePageview();
} else {
  document.addEventListener('DOMContentLoaded', firePageview, { once: true });
}

document.addEventListener('click', (e) => {
  const link = e.target?.closest?.('a[target="_blank"]');
  const href = link?.getAttribute('href');
  if (!href) return;
  window.goatcounter?.count?.({
    path: href,
    title: link.textContent?.trim() || href,
    event: true,
  });
});
