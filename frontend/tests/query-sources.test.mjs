import assert from 'node:assert/strict'
import test from 'node:test'
import { querySources } from '../lib/query-sources.mjs'
test('uses the document and real score from the query response', () => {
  const document = {id:'a',title:'Fixture',content:'Known passage'}
  assert.deepEqual(querySources({sources:[{document,score:0}]}), [
    {id:'a', title:'Fixture', text:'Known passage', score:0},
  ])
})
test('legacy passages stay readable without a made-up score', () => {
  assert.deepEqual(querySources({contexts:['old passage']}), [
    {id:'0', title:'Source 1', text:'old passage', score:undefined},
  ])
})
test('an empty published source list stays empty', () => {
  assert.deepEqual(querySources({sources:[],contexts:['old passage']}), [])
})
