import { useLanguage } from './locale'
import { useEffect, useState } from 'react'
import { IconLock, IconLockOpen, IconRefresh } from '@tabler/icons-react'
import sodium from 'libsodium-wrappers'

// The homepage uses an ephemeral recipient and a fixed example. No wallet or network is involved.
async function sealSample(t) {
  await sodium.ready
  const { publicKey, privateKey } = sodium.crypto_box_keypair()
  const ciphertext = sodium.crypto_box_seal(
    t('More time to code next time?', '下次可以多留十分钟写代码吗？'),
    publicKey,
  )
  return {
    excerpt: sodium.to_hex(ciphertext).slice(0, 16),
    open: () => sodium.to_string(sodium.crypto_box_seal_open(ciphertext, publicKey, privateKey)),
  }
}

export function Sample() {
  const { t } = useLanguage()
  const [sample, setSample] = useState(null)
  const [message, setMessage] = useState('')
  const [resealed, setResealed] = useState(false)
  const [failed, setFailed] = useState(false)
  function seal() {
    setFailed(false)
    setMessage('')
    setSample(null)
    sealSample(t)
      .then(setSample)
      .catch(() => setFailed(true))
  }
  useEffect(seal, [t])
  function toggle() {
    if (message || failed) {
      setResealed(Boolean(message))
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
        aria-label={message ? t('Close sample', '合上示例信') : t('Open sample', '拆开示例信')}
        disabled={!sample && !failed}
        onClick={toggle}
      />
      <button
        type="button"
        className={'sample' + (message ? ' opened' : '')}
        onClick={toggle}
        disabled={!sample && !failed}
        aria-pressed={!!message}
        aria-label={
          failed
            ? t('Retry sample', '重试加密示例')
            : message
              ? t('Reseal sample', '重新加密示例信')
              : t('Decrypt sample', '解密示例信')
        }
      >
        <span className="sample-action">
          <Icon size={16} stroke={1.7} />
          {failed
            ? t('Retry', '重试')
            : message
              ? t('Reseal', '重新加密')
              : t('Open sample', '解密示例')}
        </span>
        <span aria-live="polite" className="sample-result">
          {failed ? (
            t('Sample unavailable', '示例加载失败')
          ) : message ? (
            <span key="text">{message}</span>
          ) : resealed && sample ? (
            <code>{sample.excerpt}…</code>
          ) : null}
        </span>
      </button>
    </>
  )
}
