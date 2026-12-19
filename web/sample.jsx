import { useEffect, useState } from 'react'
import { IconLock, IconLockOpen, IconRefresh } from '@tabler/icons-react'
import sodium from 'libsodium-wrappers'

// The homepage uses an ephemeral recipient and a fixed example. No wallet or network is involved.
async function sealSample() {
  await sodium.ready
  const { publicKey, privateKey } = sodium.crypto_box_keypair()
  const ciphertext = sodium.crypto_box_seal('下次可以多留十分钟写代码吗？', publicKey)
  return {
    excerpt: sodium.to_hex(ciphertext).slice(0, 20),
    open: () => sodium.to_string(sodium.crypto_box_seal_open(ciphertext, publicKey, privateKey)),
  }
}

export function Sample() {
  const [sample, setSample] = useState(null)
  const [message, setMessage] = useState('')
  const [failed, setFailed] = useState(false)
  function seal() {
    setFailed(false)
    setMessage('')
    setSample(null)
    sealSample()
      .then(setSample)
      .catch(() => setFailed(true))
  }
  useEffect(seal, [])
  function toggle() {
    if (message || failed) {
      seal()
      return
    }
    try {
      setMessage(sample.open())
    } catch {
      setFailed(true)
    }
  }
  const Icon = failed ? IconRefresh : message ? IconLockOpen : IconLock
  return (
    <>
      <button
        type="button"
        className="seal"
        tabIndex={-1}
        aria-label={message ? '合上示例信' : '拆开示例信'}
        disabled={!sample && !failed}
        onClick={toggle}
      />
      <button
        type="button"
        className={'sample' + (message ? ' opened' : '')}
        onClick={toggle}
        disabled={!sample && !failed}
        aria-pressed={!!message}
        aria-label={failed ? '重试加密示例' : message ? '重新加密示例信' : '解密示例信'}
      >
        <span className="sample-action">
          <Icon size={16} stroke={1.7} />
          {failed ? '重试' : message ? '重新加密' : '解密示例'}
        </span>
        <span aria-live="polite" className="sample-result">
          {failed ? (
            '示例加载失败'
          ) : message ? (
            <span key="text">{message}</span>
          ) : (
            <code key="cipher">{sample ? sample.excerpt + '…' : '正在加密…'}</code>
          )}
        </span>
      </button>
    </>
  )
}
