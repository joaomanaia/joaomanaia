const UMAMI_PATHS = {
  "/orange.js": "/script.js",
  "/yellow.js": "/recorder.js",
  "/api/send": "/api/send",
}

export default {
  async fetch(request, env) {
    const incomingUrl = new URL(request.url)
    const upstreamPath = UMAMI_PATHS[incomingUrl.pathname]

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
