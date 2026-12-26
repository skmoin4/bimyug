/**
 * Keep-alive for hosts that put an idle service to sleep (Render's free plan
 * sleeps after about 15 minutes without incoming requests).
 *
 * Once the server has started, it requests its own public /api/health URL every
 * few minutes. That counts as incoming traffic, so the service stays awake.
 * It only runs when a public URL is known: Render sets RENDER_EXTERNAL_URL
 * automatically; on other hosts set KEEP_ALIVE_URL. Locally it does nothing.
 */
// Minutes between pings; must stay under the host's idle limit. Override with KEEP_ALIVE_MINUTES.
const INTERVAL_MS = (Number(process.env.KEEP_ALIVE_MINUTES) || 10) * 60 * 1000;

export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (process.env.KEEP_ALIVE === "off") return;

  const base = process.env.KEEP_ALIVE_URL ?? process.env.RENDER_EXTERNAL_URL;
  if (!base) return;
  const url = `${base.replace(/\/$/, "")}/api/health`;

  const ping = async () => {
    try {
      const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(20_000) });
      if (!res.ok) console.warn(`[keep-alive] ${url} answered ${res.status}`);
    } catch (error) {
      console.warn(`[keep-alive] ping failed: ${error instanceof Error ? error.message : error}`);
    }
  };

  // unref() so this timer never keeps the process from shutting down cleanly.
  setInterval(ping, INTERVAL_MS).unref();
  console.log(`[keep-alive] pinging ${url} every ${Math.round(INTERVAL_MS / 6000) / 10} minutes`);
}
