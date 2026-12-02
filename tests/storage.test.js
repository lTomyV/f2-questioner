import test from 'node:test'
import assert from 'node:assert/strict'
import { STORAGE_KEY, safeRead, safeWrite, getBrowserStorage } from '../src/lib/storage.js'

function mockStorage({ getImpl, setImpl } = {}) {
  const store = new Map()
  return {
    getItem(key) {
      if (getImpl) return getImpl(key)
      return store.has(key) ? store.get(key) : null
    },
    setItem(key, value) {
      if (setImpl) return setImpl(key, value)
      store.set(key, String(value))
    },
    removeItem(key) { store.delete(key) },
  }
}

test('lee JSON válido con schemaVersion 2', () => {
  const storage = mockStorage()
  storage.setItem(STORAGE_KEY, JSON.stringify({ schemaVersion: 2, hello: 'world' }))
  const result = safeRead(storage)
  assert.equal(result.error, null)
  assert.deepEqual(result.data, { schemaVersion: 2, hello: 'world' })
})

test('JSON corrupto devuelve error y no lanza', () => {
  const storage = mockStorage()
  storage.setItem(STORAGE_KEY, '{bad json')
  const result = safeRead(storage)
  assert.equal(result.data, null)
  assert.ok(result.error)
})

test('getItem que lanza devuelve error', () => {
  const storage = mockStorage({ getImpl: () => { throw new Error('boom') } })
  const result = safeRead(storage)
  assert.equal(result.data, null)
  assert.ok(result.error)
})

test('setItem que lanza devuelve ok false', () => {
  const storage = mockStorage({ setImpl: () => { throw new Error('full') } })
  const result = safeWrite(storage, { schemaVersion: 2 })
  assert.equal(result.ok, false)
  assert.ok(result.error)
})

test('storage nulo se maneja con seguridad', () => {
  assert.deepEqual(safeRead(null), { data: null, error: null })
  assert.deepEqual(safeWrite(null, { schemaVersion: 2 }), { ok: false, error: 'storage unavailable' })
})

test('versión distinta de 2 se rechaza', () => {
  const storage = mockStorage()
  storage.setItem(STORAGE_KEY, JSON.stringify({ schemaVersion: 1 }))
  const result = safeRead(storage)
  assert.equal(result.data, null)
  assert.ok(result.error)
})

test('getBrowserStorage no lanza sin window', () => {
  const s = getBrowserStorage()
  // in node it may be null
  assert.ok(s === null || typeof s.getItem === 'function')
})
