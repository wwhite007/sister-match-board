import { BookOpenText, Orbit } from 'lucide-react'
import ThemeToggle from './ThemeToggle.jsx'

function Header({ currentSeason, theme, onThemeChange, onRulesOpen }) {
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
          <div className="current-season-chip" aria-label={`当前赛季 ${currentSeason}`}>
            <span>当前赛季</span>
            <strong>{currentSeason}</strong>
          </div>
          <button className="text-button" type="button" onClick={onRulesOpen}>
            <BookOpenText size={17} aria-hidden="true" />
            <span>评分规则</span>
          </button>
          <ThemeToggle theme={theme} onToggle={onThemeChange} />
        </div>
      </div>
    </header>
  )
}

export default Header
