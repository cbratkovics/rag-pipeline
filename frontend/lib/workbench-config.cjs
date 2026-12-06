// Resolved once at build time. Only the selected URL is passed to the browser.
const retired = new Set(['rag-pipeline-api-hksb.onrender.com', 'rag-pipeline-api.onrender.com'])

function resolveWorkbenchApi(env) {
  for (const value of [env.NEXT_PUBLIC_API_URL, env.NEXT_PUBLIC_API_BASE_URL]) {
    if (!value?.trim()) continue
    let url
    try { url = new URL(value.trim()) } catch { continue }
    const host = url.hostname.toLowerCase().replace(/\.$/, '')
    if (retired.has(host) || !['http:', 'https:'].includes(url.protocol) ||
        url.username || url.password || url.search || url.hash) continue
    if (env.VERCEL && (host === 'localhost' || host === '[::1]' || /^127\./.test(host))) continue
    return url.href.replace(/\/+$/, '')
  }
  return env.NODE_ENV === 'development' && !env.VERCEL ? 'http://localhost:8000' : ''
}
module.exports = { resolveWorkbenchApi }
