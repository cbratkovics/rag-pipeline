/** Check the FastAPI liveness endpoint. A successful query is a separate check. */
export async function backendResponds(base, request = fetch) {
  if (!base) return false
  try {
    const response = await request(base.replace(/\/$/, '') + '/healthz', {
      cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(8000),
    })
    return response.ok && (await response.json())?.status === 'ok'
  } catch {
    return false
  }
}
