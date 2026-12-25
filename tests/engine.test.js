import test from 'node:test'
import assert from 'node:assert/strict'
import { experiment, types } from '../engine.js'
test('invalid target is rejected', () => assert.throws(() => experiment({ type: 'crash', target: 99 })))
test('inject all six faults, replay and deduplicate', { timeout: 20000 }, async () => {
  const results = await Promise.all(
    types.map(
      (type) =>
        new Promise((resolve) => {
          experiment({ type, target: 1, seconds: 5, rate: 90, retry: true, delay: 600 }, resolve)
        }),
    ),
  )
  for (const s of results) {
    assert.equal(s.phase, 'done')
    assert.equal(s.sent, s.unique)
    assert.equal(s.lag, 0)
    assert.ok(s.history.some((h) => h.phase === 'fault'))
    if (['duplicate', 'latency'].includes(s.type)) assert.ok(s.duplicates > 0)
    if (s.type !== 'duplicate') assert.ok(s.retries > 0)
  }
})
