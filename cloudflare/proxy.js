// Cloudflare Worker: serves a Render app under <name>.furida.workers.dev, so all party sites are same-site.
// Passes every request through unchanged, WebSocket upgrades included. Set the variable TARGET, e.g. kontextlos.onrender.com
// A sleeping free Render server answers requests from a Worker with 502 and does not wake up. So when a page comes back
// 502/503, the browser is sent to the bare onrender address: Render wakes the server there (with its own loading screen),
// and our page, once it loads, sends the browser back here.
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    url.hostname = env.TARGET;
    const res = await fetch(new Request(url, req));
    const page = req.method === "GET" && !req.headers.get("upgrade") && (req.headers.get("sec-fetch-mode") === "navigate" || (req.headers.get("accept") || "").includes("text/html"));
    if (page && (res.status === 502 || res.status === 503)) return Response.redirect(`https://${env.TARGET}${url.pathname}${url.search}`, 302);
    return res;
  },
};
