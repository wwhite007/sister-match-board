import { BookOpenText, LogOut, Orbit, Plus, ShieldCheck } from 'lucide-react'
import ThemeToggle from './ThemeToggle.jsx'

function Header({ currentSeason, user, theme, isLoggingOut, onThemeChange, onRulesOpen, onAdd, onLogout }) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <a className="brand" href="#top" aria-label="MATCH ARCHIVE 首页">
          <span className="brand-mark"><Orbit size={20} aria-hidden="true" /></span>
          <span>
            <strong>MATCH ARCHIVE</strong>
            <small>虚拟嘉宾匹配系统</small>
          </span>
        </a>

        <div className="header-actions">
          <div className="admin-chip" title={`已登录：${user?.username || 'admin'}`}>
            <ShieldCheck size={15} aria-hidden="true" /><span>{user?.username || 'admin'}</span>
          </div>
          <div className="current-season-chip" aria-label={`当前赛季 ${currentSeason}`}>
            <span>当前赛季</span>
            <strong>{currentSeason}</strong>
          </div>
          <button className="text-button" type="button" onClick={onRulesOpen}>
            <BookOpenText size={17} aria-hidden="true" />
            <span>评分规则</span>
          </button>
          <button className="text-button header-add-button" type="button" onClick={onAdd}>
            <Plus size={17} aria-hidden="true" /><span>添加嘉宾</span>
          </button>
          <button className="icon-button" type="button" onClick={onLogout} disabled={isLoggingOut} aria-label="退出登录" title="退出登录">
            <LogOut size={18} aria-hidden="true" />
          </button>
          <ThemeToggle theme={theme} onToggle={onThemeChange} />
        </div>
      </div>
    </header>
  )
}

export default Header
