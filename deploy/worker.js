/* Center Águia — Worker de borda
   - força HTTPS e host canônico com 301
   - canonicaliza /index.html e URLs .html para a versão sem extensão (301)
   - serve 404.html com status 404 e noindex
   - garante content-type de webmanifest/xml/txt/ico/webp
*/
const TYPES = {
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".ico": "image/x-icon",
  ".webp": "image/webp",
  ".woff2": "font/woff2"
};

async function notFoundResponse(request, env, url) {
  let asset = await env.ASSETS.fetch(
    new Request(new URL("/404", url).toString(), { method: "GET", headers: request.headers })
  );
  if (asset.status !== 200) {
    asset = await env.ASSETS.fetch(
      new Request(new URL("/404.html", url).toString(), { method: "GET", headers: request.headers })
    );
  }
  return new Response(asset.body, {
    status: 404,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "x-robots-tag": "noindex"
    }
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = "https://" + url.host;

    if (request.headers.get("x-forwarded-proto") === "http") {
      return Response.redirect("https://" + url.host + url.pathname + url.search, 301);
    }

    if (url.hostname === "www.centeraguia.com.br") {
      return Response.redirect("https://centeraguia.com.br" + url.pathname + url.search, 301);
    }

    if (url.pathname === "/index.html") {
      return Response.redirect(origin + "/" + url.search, 301);
    }

    const MOVED = {
      "/privacidade": "/pages/privacidade",
      "/privacidade.html": "/pages/privacidade",
      "/termos": "/pages/termos",
      "/termos.html": "/pages/termos"
    };
    if (MOVED[url.pathname]) {
      return Response.redirect(origin + MOVED[url.pathname] + url.search, 301);
    }

    if (/\.html$/.test(url.pathname)) {
      return Response.redirect(origin + url.pathname.replace(/\.html$/, "") + url.search, 301);
    }

    if (url.pathname === "/404") {
      return notFoundResponse(request, env, url);
    }

    const response = await env.ASSETS.fetch(request);

    if (response.status === 404) {
      return notFoundResponse(request, env, url);
    }

    const dot = url.pathname.lastIndexOf(".");
    const ext = dot === -1 ? "" : url.pathname.slice(dot);
    const type = TYPES[ext];
    if (type && response.headers.get("content-type") !== type) {
      const headers = new Headers(response.headers);
      headers.set("content-type", type);
      return new Response(response.body, { status: response.status, headers });
    }

    return response;
  }
};
