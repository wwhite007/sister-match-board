import { MoonStar, Sun } from 'lucide-react'

function ThemeToggle({ theme, onToggle }) {
  const isDark = theme === 'dark'

  return (
    <button
      className="icon-button theme-toggle"
      type="button"
      onClick={onToggle}
      aria-label={isDark ? '切换到浅色主题' : '切换到深色主题'}
      title={isDark ? '切换到浅色主题' : '切换到深色主题'}
    >
      {isDark ? <Sun size={18} aria-hidden="true" /> : <MoonStar size={18} aria-hidden="true" />}
    </button>
  )
}

export default ThemeToggle
