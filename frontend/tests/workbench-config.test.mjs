import assert from 'node:assert/strict'
import test from 'node:test'
import config from '../lib/workbench-config.cjs'
import { backendResponds } from '../lib/backend-health.mjs'
const resolve = config.resolveWorkbenchApi
const hosted = { NODE_ENV: 'production', VERCEL: '1' }
test('a portfolio with no configured backend makes no liveness requests', async () => {
  assert.equal(resolve(hosted), '')
  let calls = 0
  assert.equal(await backendResponds('', () => { calls++; return Response.json({status:'ok'}) }), false)
  assert.equal(calls, 0)
})
test('retired URLs in either legacy build variable are ignored', () => {
  for (const key of ['NEXT_PUBLIC_API_URL', 'NEXT_PUBLIC_API_BASE_URL']) {
    for (const value of ['https://rag-pipeline-api-hksb.onrender.com/', 'https://RAG-PIPELINE-API.ONRENDER.COM./v1']) {
      assert.equal(resolve({...hosted,[key]:value}), '')
    }
  }
})
test('an explicitly configured replacement still works', () => {
  const alt = 'https://api.example.com/rag'
  assert.equal(resolve({...hosted,NEXT_PUBLIC_API_URL:alt+'/'}), alt)
  assert.equal(resolve({...hosted,NEXT_PUBLIC_API_URL:'https://rag-pipeline-api-hksb.onrender.com',NEXT_PUBLIC_API_BASE_URL:alt}), alt)
})
test('only local development defaults to localhost', () => {
  assert.equal(resolve({NODE_ENV:'development'}), 'http://localhost:8000')
  assert.equal(resolve({...hosted,NEXT_PUBLIC_API_URL:'http://localhost:8000'}), '')
})
