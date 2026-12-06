import assert from 'node:assert/strict'
import test from 'node:test'
import { backendResponds } from '../lib/backend-health.mjs'

test('checks the configured backend liveness endpoint', async () => {
  assert.equal(await backendResponds('https://example.invalid/', async (url, init) => {
    assert.equal(url, 'https://example.invalid/healthz')
    assert.equal(init.cache, 'no-store')
    return Response.json({status: 'ok'})
  }), true)
})
for (const [label, respond] of Object.entries({
  'no server': () => new Response('Not Found', { status: 404 }),
  'HTML landing page': () => new Response('<html></html>'),
  'unhealthy JSON': () => Response.json({status: 'unhealthy'}),
  'frontend health': () => Response.json({status: 'healthy', service: 'frontend'}),
  'network failure': () => { throw new TypeError('fetch failed') },
})) {
  test(label, async () => assert.equal(await backendResponds('https://example.invalid', respond), false))
}
