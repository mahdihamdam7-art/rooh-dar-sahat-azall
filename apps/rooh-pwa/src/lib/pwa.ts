// The only service-worker registrar. Never registers in dev, iframes or Lovable previews.
const SW_URL = `${import.meta.env.BASE_URL}sw.js`;

function refused(): boolean {
  if (!import.meta.env.PROD) return true;
  if (window.self !== window.top) return true;
  const h = window.location.hostname.toLowerCase();
  const label = h.split(".")[0] ?? "";
  if (/\.(lovable\.app|gpt-eng\.com|gptengineer\.run)$/.test(h)) {
    if (/^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/.test(label)) return true;
    if (/^project--.+-dev$/.test(label)) return true;
  }
  if (h === "lovableproject.com" || h.endsWith(".lovableproject.com")) return true;
  if (h === "lovableproject-dev.com" || h.endsWith(".lovableproject-dev.com")) return true;
  if (h === "beta.lovable.dev" || h.endsWith(".beta.lovable.dev")) return true;
  if (new URLSearchParams(window.location.search).get("sw") === "off") return true;
  return false;
}

async function unregisterOwn() {
  const regs = await navigator.serviceWorker.getRegistrations();
  await Promise.all(
    regs.filter((r) => r.active?.scriptURL.endsWith(SW_URL)).map((r) => r.unregister()),
  );
}

export function registerServiceWorker() {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
  if (refused()) {
    void unregisterOwn().catch(() => undefined);
    return;
  }
  void navigator.serviceWorker
    .register(SW_URL, { updateViaCache: "none" })
    .then(async (registration) => {
      void registration.update().catch(() => undefined);
      try {
        const cache = await caches.open(`workbox-runtime-${registration.scope}`);
        if (!(await cache.match(location.pathname))) await cache.add(location.pathname);
      } catch {
        /* ignore */
      }
    })
    .catch(() => undefined);
}
