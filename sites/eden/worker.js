import { headers } from './cabecalhos.js'

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    if (url.pathname.startsWith('/api/')) {
      return Response.json(
        { error: 'Os orçamentos agora são pelo WhatsApp. Atualize a página para continuar.' },
        { status: 410, headers: { ...headers, 'Cache-Control': 'no-store' } },
      )
    }
    if (!['GET', 'HEAD'].includes(request.method)) {
      return new Response(null, { status: 405, headers: { ...headers, Allow: 'GET, HEAD' } })
    }
    if (url.pathname === '/equipe.html') return Response.redirect(url.origin + '/', 302)
    if (url.pathname === '/') url.pathname = '/index.html'
    const asset = await env.ASSETS.fetch(new Request(url, request))
    const response = new Response(asset.body, asset)
    for (const [key, value] of Object.entries(headers)) response.headers.set(key, value)
    return response
  },
}
