import test from 'node:test'
import assert from 'node:assert/strict'
import { parseImageOrder } from '../utils/productImages.js'

const current = ['https://img/a', 'https://img/b', 'https://img/c']

test('reorders and removes existing photos', () => {
    assert.deepEqual(parseImageOrder(JSON.stringify(['https://img/c', 'https://img/a']), current, 0), ['https://img/c', 'https://img/a'])
})

test('places new photos where the admin put them', () => {
    assert.deepEqual(parseImageOrder(['new:1', 'https://img/a', 'new:0'], current, 2), [{ file: 1 }, 'https://img/a', { file: 0 }])
})

test('rejects a photo that is not on the product', () => {
    assert.throws(() => parseImageOrder(['https://evil/x'], current, 0), /no longer belongs/)
    assert.throws(() => parseImageOrder([null], current, 0), /no longer belongs/)
})

test('rejects placeholders that do not match the uploaded files', () => {
    assert.throws(() => parseImageOrder(['new:1'], current, 1), /Invalid/)
    assert.throws(() => parseImageOrder(['new:0', 'new:0'], current, 1), /Invalid/)
    assert.throws(() => parseImageOrder(['https://img/a'], current, 1), /Invalid/)
})

test('rejects an empty, malformed or missing list', () => {
    assert.throws(() => parseImageOrder('[]', current, 0), /at least one/)
    assert.throws(() => parseImageOrder('{oops', current, 0), /Invalid/)
    assert.throws(() => parseImageOrder(undefined, current, 0), /Invalid/)
})

test('allows 10 photos but not 11', () => {
    const list = (n) => Array.from({ length: n }, (_, i) => `new:${i}`)
    assert.equal(parseImageOrder(list(10), [], 10).length, 10)
    assert.throws(() => parseImageOrder(list(11), [], 11), /at most 10/)
})
