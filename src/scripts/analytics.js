// The endpoint goes on window.goatcounter rather than a data-goatcounter
// attribute: Astro's client-side navigation removes injected <head> scripts,
// and count.js would look for that attribute again on every call.
window.goatcounter = {
  endpoint: 'https://jaearly.goatcounter.com/count',
  no_onload: true,
};

// Hits made before count.js has loaded; null once it is ready.
let pending = [];

function count(vars) {
  if (pending) pending.push(vars);
  else window.goatcounter.count?.(vars);
}

const script = document.createElement('script');
script.async = true;
script.src = 'https://gc.zgo.at/count.js';
script.onload = () => {
  const queued = pending;
  pending = null;
  queued.forEach(count);
};
document.head.appendChild(script);

// astro:page-load fires on the initial load and after every client-side
// navigation, once the new page's title is in place.
let lastPath = null;
document.addEventListener('astro:page-load', () => {
  const path = location.pathname + location.search + location.hash;
  if (path === lastPath) return;
  lastPath = path;
  count({ path, title: document.title });
});

document.addEventListener('click', (e) => {
  const link = e.target?.closest?.('a[target="_blank"]');
  const href = link?.getAttribute('href');
  if (!href) return;
  count({
    path: href,
    title: link.textContent?.trim() || href,
    event: true,
  });
});
