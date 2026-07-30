import { useState } from 'react'
import { Database, Fingerprint, LoaderCircle, LockKeyhole, Orbit, ShieldCheck } from 'lucide-react'
import { authApi } from '../services/api.js'
import ThemeToggle from '../components/ThemeToggle.jsx'

function LoginPage({ theme, onThemeChange, onLogin }) {
  const [credentials, setCredentials] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      const { user } = await authApi.login(credentials)
      onLogin(user)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="login-page">
      <div className="login-grid" aria-hidden="true" />
      <div className="login-orb login-orb--one" aria-hidden="true" />
      <div className="login-orb login-orb--two" aria-hidden="true" />

      <header className="login-header">
        <a className="brand" href="#login" aria-label="MATCH ARCHIVE 登录">
          <span className="brand-mark"><Orbit size={20} aria-hidden="true" /></span>
          <span><strong>MATCH ARCHIVE</strong><small>虚拟嘉宾匹配系统</small></span>
        </a>
        <ThemeToggle theme={theme} onToggle={onThemeChange} />
      </header>

      <section className="login-stage" id="login">
        <div className="login-intro">
          <p className="login-kicker"><ShieldCheck size={15} aria-hidden="true" /> Restricted archive</p>
          <h1><span>SECURE</span><span className="title-outline">ACCESS</span></h1>
          <h2>管理员安全入口</h2>
          <p>嘉宾档案、赛季统计与分析面板均为受保护内容。完成身份验证后方可进入系统。</p>

          <div className="login-security-list">
            <div><Fingerprint aria-hidden="true" /><span><strong>Session Auth</strong><small>服务端会话验证</small></span></div>
            <div><Database aria-hidden="true" /><span><strong>SQLite Vault</strong><small>本地数据库存储</small></span></div>
            <div><LockKeyhole aria-hidden="true" /><span><strong>HttpOnly Cookie</strong><small>凭据不进入浏览器存储</small></span></div>
          </div>
        </div>

        <form className="login-panel" onSubmit={handleSubmit}>
          <div className="login-panel__scanline" aria-hidden="true" />
          <div className="login-panel__header">
            <div className="login-panel__icon"><LockKeyhole size={22} aria-hidden="true" /></div>
            <div><span>IDENTITY CHECK</span><h2>登录 MATCH ARCHIVE</h2></div>
            <small>01 / AUTH</small>
          </div>

          <label className="login-field">
            <span>管理员用户名</span>
            <input
              type="text"
              value={credentials.username}
              onChange={(event) => setCredentials((current) => ({ ...current, username: event.target.value }))}
              autoComplete="username"
              autoFocus
              required
              placeholder="输入用户名"
            />
          </label>

          <label className="login-field">
            <span>密码</span>
            <input
              type="password"
              value={credentials.password}
              onChange={(event) => setCredentials((current) => ({ ...current, password: event.target.value }))}
              autoComplete="current-password"
              required
              placeholder="输入密码"
            />
          </label>

          {error && <div className="login-error" role="alert">{error}</div>}

          <button className="login-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? <LoaderCircle className="spin" size={18} aria-hidden="true" /> : <Fingerprint size={18} aria-hidden="true" />}
            {isSubmitting ? '正在验证' : '验证身份并进入'}
          </button>

          <p className="login-privacy"><ShieldCheck size={13} aria-hidden="true" /> 登录状态由服务器安全维护，本页面不保存密码或令牌。</p>
        </form>
      </section>
    </main>
  )
}

export default LoginPage
