import test from 'node:test'
import assert from 'node:assert/strict'
import { fixture } from './fixture.mjs'
import sodium from 'libsodium-wrappers'
await sodium.ready
const hex = (buf) => '0x' + sodium.to_hex(buf)
test('only the correct key opens the on-chain sealed box', async (t) => {
  const { call, read } = await fixture(t)
  const key = sodium.crypto_box_keypair(),
    other = sodium.crypto_box_keypair()
  const message = '希望有更多动手时间'
  await call('register', 0, '工作坊', hex(key.publicKey))
  const cipher = hex(sodium.crypto_box_seal(message, key.publicKey))
  await call('deliver', 1, 1, cipher)
  assert.equal((await read('boxes', 1)).total, 1n)
  const bytes = sodium.from_hex((await read('letters', 1, 1)).slice(2))
  assert.throws(() => sodium.crypto_box_seal_open(bytes, other.publicKey, other.privateKey))
  assert.equal(
    sodium.to_string(sodium.crypto_box_seal_open(bytes, key.publicKey, key.privateKey)),
    message,
  )
})
test('reject absent inboxes, zero public keys and short payloads', async (t) => {
  const { call } = await fixture(t)
  await assert.rejects(call('register', 0, 'box', '0x' + '00'.repeat(32)))
  await assert.rejects(call('deliver', 1, 1, '0x' + 'ff'.repeat(88)))
  await call('register', 0, 'box', hex(sodium.crypto_box_keypair().publicKey))
  await assert.rejects(call('deliver', 1, 1, '0x1234'))
})
