const UMAMI_PATHS = {
  "/orange.js": "/script.js",
  "/yellow.js": "/recorder.js",
  "/api/send": "/api/send",
  "/api/record": "/api/record",
}

const UMAMI_RECORDER_SETTINGS_PATH =
  /^\/api\/websites\/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\/recorder$/i

export default {
  async fetch(request, env) {
    const incomingUrl = new URL(request.url)

    if (incomingUrl.hostname === "www.joaomanaia.dev") {
      incomingUrl.hostname = "joaomanaia.dev"
      incomingUrl.protocol = "https:"
      return Response.redirect(incomingUrl, 301)
    }

    const upstreamPath =
      UMAMI_PATHS[incomingUrl.pathname] ??
      (UMAMI_RECORDER_SETTINGS_PATH.test(incomingUrl.pathname) ? incomingUrl.pathname : null)

    if (upstreamPath) {
      const umamiOrigin = env.UMAMI_ORIGIN || "https://umami.joaomanaia.dev"
      const upstreamUrl = new URL(upstreamPath, umamiOrigin)
      upstreamUrl.search = incomingUrl.search

      const upstreamRequest = new Request(upstreamUrl, request)
      const clientIp = request.headers.get("CF-Connecting-IP")

      upstreamRequest.headers.set("X-Forwarded-Host", incomingUrl.host)
      upstreamRequest.headers.set("X-Forwarded-Proto", incomingUrl.protocol.slice(0, -1))
      if (clientIp) {
        upstreamRequest.headers.set("X-Real-IP", clientIp)
        upstreamRequest.headers.set("X-Forwarded-For", clientIp)
      }

      return fetch(upstreamRequest)
    }

    return env.ASSETS.fetch(request)
  },
}
