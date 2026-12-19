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
  return (
    <form
      onSubmit={(e) => {
        const f = form(e)
        run(async () => {
          await sodium.ready
          const pair = sodium.crypto_box_keypair(),
            pub = '0x' + sodium.to_hex(pair.publicKey)
          if (!f.label.trim()) throw Error('请填写信箱名称。')
          localStorage.setItem(storage(pub), sodium.to_hex(pair.privateKey))
          await write('register', f.label.trim(), pub)
        })
      }}
    >
      <h2>创建加密意见箱</h2>
      <Field label="信箱名称" name="label" placeholder="例如，周末工作坊反馈" maxLength={16} />
      <div className="instructions">
        <IconKey />
        <div>
          <h3>私钥保存在本浏览器</h3>
          <p>创建后请下载备份。更换设备或清空浏览器数据后，需要导入备份才能读信。</p>
        </div>
      </div>
      <div className="instructions">
        <IconSend />
        <div>
          <h3>分享收信链接</h3>
          <p>任何人都能向你投递。正文加密，交易地址和投递时间仍然公开。</p>
        </div>
      </div>
      <Action>生成密钥并创建信箱</Action>
    </form>
  )
}
function Detail({ row: r, run, write, user }) {
  const mine = user === r.owner,
    [reading, setRead] = useState(mine),
    [opened, show] = useState({}),
    [secret, setSecret] = useState(() => localStorage.getItem(storage(r.pubkey)))
  const [msg, type] = useState('')
  const revealed = Object.keys(opened).length > 0
  const unlock = async () => {
    await sodium.ready
    if (!secret) throw Error('此浏览器没有私钥，请先导入备份。')
    let result = {}
    for (const bytes of r.letters) {
      try {
        result[bytes] = sodium.to_string(
          sodium.crypto_box_seal_open(raw(bytes), raw(r.pubkey), sodium.from_hex(secret)),
        )
      } catch {
        result[bytes] = '密文无效或密钥不匹配。'
      }
    }
    show(result)
  }
  return (
    <>
      <h2>{r.label}</h2>
      <div className="row hint">
        收件公钥 <Copy value={r.pubkey} />
      </div>
      <div className="switch">
        <button
          aria-pressed={!reading}
          onClick={() => {
            show({})
            setRead(false)
          }}
        >
          <IconPencil size={17} /> 写反馈
        </button>
        <button aria-pressed={reading} onClick={() => setRead(true)}>
          <IconMailOpened size={17} /> 收件箱 · {r.total}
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
                  备份私钥
                </button>
              )}
              <label className="text file">
                <IconUpload size={16} /> 导入私钥
                <input
                  aria-label="选择密钥文件"
                  type="file"
                  accept=".json"
                  onChange={(e) => {
                    const file = e.target.files[0]
                    if (file)
                      run(async () => {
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
                          throw Error('这份备份不属于当前信箱。')
                        localStorage.setItem(storage(r.pubkey), data.secret)
                        setSecret(data.secret)
                      }, '私钥已导入')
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
                      <IconLock size={18} /> 隐藏正文
                    </>
                  ) : (
                    <>
                      <IconLockOpen size={18} /> 在本机解密
                    </>
                  )}
                </button>
              ) : (
                <p className="hint">仅展示链上密文。收件人使用私钥才能读取正文。</p>
              )}
              <div className="letters">
                {r.letters.map((v, i) => (
                  <div className={opened[v] ? 'panel letter' : 'panel cipher'} key={i}>
                    <div className="row">
                      <small>
                        {opened[v] ? <IconMailOpened size={15} /> : <IconLock size={15} />} 来信 #
                        {r.letters.length - i}
                      </small>
                      <Copy value={v}>复制密文</Copy>
                    </div>
                    <p>{opened[v] || v.slice(0, 62) + '…'}</p>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="panel">还没有来信。复制链接分享给写信人，或切换账户试投一封。</p>
          )}
          {mine && <p className="hint">备份文件含明文私钥，请单独妥善保管。演示账户共用浏览器。</p>}
        </>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            run(async () => {
              await sodium.ready
              if (!msg.trim()) throw Error('请写下反馈。')
              const encrypted = sodium.crypto_box_seal(msg, raw(r.pubkey))
              await write('deliver', r.id, '0x' + sodium.to_hex(encrypted))
              type('')
              setRead(true)
            }, '密文已上链')
          }}
        >
          <Field label="反馈内容" tip={msg.length + ' / 400'}>
            <textarea
              required
              rows="5"
              maxLength={400}
              value={msg}
              onChange={(e) => type(e.target.value)}
              placeholder="想让下一次活动有哪些改变？"
            />
          </Field>
          <Action>加密并投递</Action>
          <p className="hint">正文只在本机加密。链上交易仍会显示发送地址。</p>
        </form>
      )}
    </>
  )
}
mount(
  {
    name: 'SecretBox',
    nav: '创建信箱',
    list: '信箱目录',
    sub: '收件设置',
    eyebrow: 'Encrypted inbox',
    headline: '公开投递，私钥拆信',
    cta: '创建信箱',
    duration: '00:45',
    intro: ['分享信箱链接，收集加密反馈。', '只有私钥持有人能读到正文，发送地址公开。'],
    create: 'register',
    status: (r) => r.total + ' 封来信',
    help: [
      '创建信箱后在收件箱里备份私钥。将链接分享给写信人，本地演示时可切换到另一个账户。',
      '写信人在浏览器用收件公钥加密。切回收件人，点击本机解密。投递地址、时间和密文长度可见。',
      '同一浏览器中的演示账户共用存储，无法隔离私钥。测试隔离请用另一个浏览器，并注意切换账户不代表身份验证。',
    ],
  },
  Create,
  Detail,
)
