import { useLanguage } from './locale'
import { useState } from 'react'
import {
  IconKey,
  IconSend,
  IconDownload,
  IconUpload,
  IconLockOpen,
  IconLock,
  IconMailOpened,
  IconPencil,
} from '@tabler/icons-react'
import sodium from 'libsodium-wrappers'
import { mount, Field, Action, Copy, form, download } from './common'
import './theme.css'
const storage = (pub) => 'inbox:' + pub
const raw = (x) => sodium.from_hex(x.slice(2))
function Create({ run, write }) {
  const { t } = useLanguage()
  return (
    <form
      onSubmit={(e) => {
        const f = form(e)
        run(async () => {
          await sodium.ready
          const pair = sodium.crypto_box_keypair(),
            pub = '0x' + sodium.to_hex(pair.publicKey)
          if (!f.label.trim()) throw Error(t('Name your inbox.', '请填写信箱名称。'))
          localStorage.setItem(storage(pub), sodium.to_hex(pair.privateKey))
          await write('register', f.label.trim(), pub)
        })
      }}
    >
      <h2>{t('Create a private inbox', '创建加密意见箱')}</h2>
      <Field
        label={t('Inbox name', '信箱名称')}
        name="label"
        placeholder={t('Workshop feedback', '例如，周末工作坊反馈')}
        maxLength={16}
      />
      <div className="instructions">
        <IconKey />
        <div>
          <h3>{t('Back up your private key', '私钥保存在本浏览器')}</h3>
          <p>
            {t(
              'Download a backup after setup. You will need it to read messages on a new device or after clearing browser data.',
              '创建后请下载备份。更换设备或清空浏览器数据后，需要导入备份才能读信。',
            )}
          </p>
        </div>
      </div>
      <div className="instructions">
        <IconSend />
        <div>
          <h3>{t('Share the inbox link', '分享收信链接')}</h3>
          <p>
            {t(
              'Anyone can send feedback. The message is encrypted, but the sender address and time are public.',
              '任何人都能向你投递。正文加密，交易地址和投递时间仍然公开。',
            )}
          </p>
        </div>
      </div>
      <Action>{t('Generate keys and create inbox', '生成密钥并创建信箱')}</Action>
    </form>
  )
}
function Detail({ row: r, run, write, user }) {
  const { t } = useLanguage()
  const mine = user === r.owner,
    [reading, setRead] = useState(mine),
    [opened, show] = useState({}),
    [secret, setSecret] = useState(() => localStorage.getItem(storage(r.pubkey)))
  const [msg, type] = useState('')
  const revealed = Object.keys(opened).length > 0
  const unlock = async () => {
    await sodium.ready
    if (!secret)
      throw Error(
        t(
          'Import your private key backup to read messages in this browser.',
          '此浏览器没有私钥，请先导入备份。',
        ),
      )
    let result = {}
    for (const bytes of r.letters) {
      try {
        result[bytes] = sodium.to_string(
          sodium.crypto_box_seal_open(raw(bytes), raw(r.pubkey), sodium.from_hex(secret)),
        )
      } catch {
        result[bytes] = t('Invalid ciphertext or incorrect key.', '密文无效或密钥不匹配。')
      }
    }
    show(result)
  }
  return (
    <>
      <h2>{r.label}</h2>
      <div className="row hint">
        {t('Public key', '收件公钥')} <Copy value={r.pubkey} />
      </div>
      <div className="switch">
        <button
          aria-pressed={!reading}
          onClick={() => {
            show({})
            setRead(false)
          }}
        >
          <IconPencil size={17} /> {t('Write', '写反馈')}
        </button>
        <button aria-pressed={reading} onClick={() => setRead(true)}>
          <IconMailOpened size={17} /> {t('Inbox ·', '收件箱 ·')} {r.total}
        </button>
      </div>
      {reading ? (
        <>
          {mine && (
            <div className="row">
              {secret && (
                <button
                  className="text"
                  onClick={() => download('SecretBox-' + r.id, { pubkey: r.pubkey, secret })}
                >
                  <IconDownload size={16} />
                  {t('Back up key', '备份私钥')}
                </button>
              )}
              <label className="text file">
                <IconUpload size={16} /> {t('Import key', '导入私钥')}
                <input
                  aria-label={t('Choose key file', '选择密钥文件')}
                  type="file"
                  accept=".json"
                  onChange={(e) => {
                    const file = e.target.files[0]
                    if (file)
                      run(
                        async () => {
                          await sodium.ready
                          const data = JSON.parse(await file.text())
                          if (
                            data.pubkey !== r.pubkey ||
                            '0x' +
                              sodium.to_hex(
                                sodium.crypto_scalarmult_base(sodium.from_hex(data.secret)),
                              ) !==
                              r.pubkey
                          )
                            throw Error(
                              t(
                                'This key does not belong to this inbox.',
                                '这份备份不属于当前信箱。',
                              ),
                            )
                          localStorage.setItem(storage(r.pubkey), data.secret)
                          setSecret(data.secret)
                        },
                        t('Private key imported', '私钥已导入'),
                      )
                  }}
                />
              </label>
            </div>
          )}
          {r.letters.length > 0 ? (
            <>
              {mine ? (
                <button className="primary" onClick={() => (revealed ? show({}) : run(unlock))}>
                  {revealed ? (
                    <>
                      <IconLock size={18} /> {t('Hide messages', '隐藏正文')}
                    </>
                  ) : (
                    <>
                      <IconLockOpen size={18} /> {t('Decrypt locally', '在本机解密')}
                    </>
                  )}
                </button>
              ) : (
                <p className="hint">
                  {t(
                    'Only ciphertext is visible. Reading the messages requires the recipient’s private key.',
                    '仅展示链上密文。收件人使用私钥才能读取正文。',
                  )}
                </p>
              )}
              <div className="letters">
                {r.letters.map((v, i) => (
                  <div className={opened[v] ? 'panel letter' : 'panel cipher'} key={i}>
                    <div className="row">
                      <small>
                        {opened[v] ? <IconMailOpened size={15} /> : <IconLock size={15} />}{' '}
                        {t('Message #', '来信 #')}
                        {r.letters.length - i}
                      </small>
                      <Copy value={v}>{t('Copy ciphertext', '复制密文')}</Copy>
                    </div>
                    <p>{opened[v] || v.slice(0, 62) + '…'}</p>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="panel">
              {t(
                'No messages yet. Share the link or switch accounts to send a test message.',
                '还没有来信。复制链接分享给写信人，或切换账户试投一封。',
              )}
            </p>
          )}
          {mine && (
            <p className="hint">
              {t(
                'Keep the backup private. It contains the unencrypted key. Demo accounts share this browser.',
                '备份文件含明文私钥，请单独妥善保管。演示账户共用浏览器。',
              )}
            </p>
          )}
        </>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            run(
              async () => {
                await sodium.ready
                if (!msg.trim()) throw Error(t('Enter your feedback.', '请写下反馈。'))
                const encrypted = sodium.crypto_box_seal(msg, raw(r.pubkey))
                await write('deliver', r.id, '0x' + sodium.to_hex(encrypted))
                type('')
                setRead(true)
              },
              t('Encrypted message recorded', '密文已上链'),
            )
          }}
        >
          <Field label={t('Message', '反馈内容')} tip={msg.length + ' / 400'}>
            <textarea
              required
              rows="5"
              maxLength={400}
              value={msg}
              onChange={(e) => type(e.target.value)}
              placeholder={t('What would you change next time?', '想让下一次活动有哪些改变？')}
            />
          </Field>
          <Action>{t('Encrypt and send', '加密并投递')}</Action>
          <p className="hint">
            {t(
              'Your browser encrypts the message. Your sending address remains public.',
              '正文只在本机加密。链上交易仍会显示发送地址。',
            )}
          </p>
        </form>
      )}
    </>
  )
}
mount(
  (t) => ({
    name: 'SecretBox',
    nav: t('Create inbox', '创建信箱'),
    list: t('Inboxes', '信箱目录'),
    sub: t('New inbox', '收件设置'),
    headline: t('Public inbox. Private messages.', '公开投递，私钥拆信'),
    cta: t('Create inbox', '创建信箱'),
    duration: '01:02',
    create: 'register',
    status: (r) =>
      t(r.total + (Number(r.total) === 1 ? ' message' : ' messages'), r.total + ' 封来信'),
    help: [
      t(
        'Back up your private key in the inbox. Share the inbox link or switch accounts to try sending a message.',
        '创建信箱后在收件箱里备份私钥。将链接分享给写信人，本地演示时可切换到另一个账户。',
      ),
      t(
        'The sender’s browser encrypts the message with your public key. Decrypt it locally with the private key. The sending address, time and ciphertext length remain public.',
        '写信人在浏览器用收件公钥加密。切回收件人，点击本机解密。投递地址、时间和密文长度可见。',
      ),
      t(
        'Demo accounts share browser storage. To test key isolation, use another browser. Switching accounts does not verify identity.',
        '同一浏览器中的演示账户共用存储，无法隔离私钥。测试隔离请用另一个浏览器，并注意切换账户不代表身份验证。',
      ),
    ],
  }),
  Create,
  Detail,
)
