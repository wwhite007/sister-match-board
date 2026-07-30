import { useCallback, useEffect, useMemo, useState } from 'react'
import { Archive, Database, LoaderCircle, Plus, Radio, RefreshCw } from 'lucide-react'
import { ApiError, authApi, contestantsApi } from '../services/api.js'
import { getSeasonStats } from '../utils/score.js'
import Header from '../components/Header.jsx'
import HeroStats from '../components/HeroStats.jsx'
import SeasonFilter from '../components/SeasonFilter.jsx'
import ContestantCard from '../components/ContestantCard.jsx'
import ContestantDetailModal from '../components/ContestantDetailModal.jsx'
import ContestantForm from '../components/ContestantForm.jsx'
import RulesModal from '../components/RulesModal.jsx'

const UNASSIGNED_SEASON = '未填写'
const getSeasonKey = (contestant) => contestant.season || UNASSIGNED_SEASON
const getSeasonNumber = (season) => {
  const match = /^S(\d+)$/i.exec(season)
  return match ? Number(match[1]) : null
}

const sortSeasons = (a, b) => {
  const aNumber = getSeasonNumber(a)
  const bNumber = getSeasonNumber(b)
  if (aNumber !== null && bNumber !== null) return aNumber - bNumber
  if (aNumber !== null) return -1
  if (bNumber !== null) return 1
  return a.localeCompare(b, 'zh-CN')
}

function DashboardPage({ user, theme, onThemeChange, onSessionExpired, onLogout }) {
  const [contestants, setContestants] = useState([])
  const [selectedSeason, setSelectedSeason] = useState(null)
  const [selectedContestant, setSelectedContestant] = useState(null)
  const [formState, setFormState] = useState(null)
  const [isRulesOpen, setIsRulesOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [notification, setNotification] = useState(null)

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type })
    window.setTimeout(() => setNotification(null), 3200)
  }

  const handleApiError = useCallback((error) => {
    if (error instanceof ApiError && error.status === 401) {
      onSessionExpired()
      return true
    }
    return false
  }, [onSessionExpired])

  const loadContestants = useCallback(async ({ quiet = false } = {}) => {
    if (!quiet) setIsLoading(true)
    setLoadError('')

    try {
      const { contestants: nextContestants } = await contestantsApi.list()
      setContestants(nextContestants)
    } catch (error) {
      if (!handleApiError(error)) setLoadError(error.message)
    } finally {
      setIsLoading(false)
    }
  }, [handleApiError])

  useEffect(() => {
    loadContestants()
  }, [loadContestants])

  const seasons = useMemo(
    () => [...new Set(contestants.map(getSeasonKey))].sort(sortSeasons),
    [contestants],
  )

  useEffect(() => {
    if (seasons.length === 0) {
      setSelectedSeason(null)
      return
    }
    if (selectedSeason && seasons.includes(selectedSeason)) return
    const latestScoredSeason = [...seasons].reverse().find((season) => season !== UNASSIGNED_SEASON)
    setSelectedSeason(latestScoredSeason || seasons.at(-1))
  }, [seasons, selectedSeason])

  const seasonContestants = useMemo(
    () => contestants.filter((contestant) => getSeasonKey(contestant) === selectedSeason),
    [contestants, selectedSeason],
  )

  const seasonCounts = useMemo(
    () => Object.fromEntries(seasons.map((season) => [
      season,
      contestants.filter((contestant) => getSeasonKey(contestant) === season).length,
    ])),
    [contestants, seasons],
  )

  const stats = useMemo(() => getSeasonStats(seasonContestants), [seasonContestants])
  const displaySeason = selectedSeason || '--'

  const handleSave = async (payload) => {
    try {
      const result = formState?.mode === 'edit'
        ? await contestantsApi.update(formState.contestant.id, payload)
        : await contestantsApi.create(payload)

      setContestants((current) => {
        if (formState?.mode === 'edit') {
          return current.map((item) => (item.id === result.contestant.id ? result.contestant : item))
        }
        return [...current, result.contestant]
      })
      setSelectedSeason(getSeasonKey(result.contestant))
      setFormState(null)
      showNotification(formState?.mode === 'edit' ? '嘉宾档案已更新。' : '新嘉宾已添加。')
      return result.contestant
    } catch (error) {
      if (handleApiError(error)) return null
      throw error
    }
  }

  const handleDelete = async (contestant) => {
    const displayName = contestant.name || '未命名嘉宾'
    const confirmed = window.confirm(`确定删除“${displayName}”吗？此操作需要二次确认且无法在页面内撤销。`)
    if (!confirmed) return

    try {
      await contestantsApi.remove(contestant.id)
      setContestants((current) => current.filter((item) => item.id !== contestant.id))
      setSelectedContestant((current) => (current?.id === contestant.id ? null : current))
      showNotification(`已删除“${displayName}”。`)
    } catch (error) {
      if (!handleApiError(error)) showNotification(error.message, 'error')
    }
  }

  const handleLogout = async () => {
    setIsLoggingOut(true)
    try {
      await authApi.logout()
    } finally {
      setIsLoggingOut(false)
      onLogout()
    }
  }

  return (
    <div className="app-shell">
      <Header
        currentSeason={displaySeason}
        user={user}
        theme={theme}
        isLoggingOut={isLoggingOut}
        onThemeChange={onThemeChange}
        onRulesOpen={() => setIsRulesOpen(true)}
        onAdd={() => setFormState({ mode: 'create', contestant: null })}
        onLogout={handleLogout}
      />

      <main>
        <HeroStats currentSeason={displaySeason} stats={stats} />

        <section className="season-section page-section" aria-labelledby="season-heading">
          <div className="section-heading-row">
            <div>
              <p className="section-kicker"><Radio size={14} aria-hidden="true" /> Season signal</p>
              <h2 id="season-heading">选择观测赛季</h2>
            </div>
            <p className="section-note">档案已连接 SQLite 数据库，切换赛季后统计与嘉宾面板将同步刷新。</p>
          </div>
          {seasons.length > 0 ? (
            <SeasonFilter
              seasons={seasons}
              selectedSeason={selectedSeason}
              seasonCounts={seasonCounts}
              onChange={(season) => {
                setSelectedSeason(season)
                setSelectedContestant(null)
              }}
            />
          ) : (
            <div className="season-empty-strip">数据库中还没有赛季记录</div>
          )}
        </section>

        <section className="archive-section page-section" aria-labelledby="archive-heading">
          <div className="section-heading-row archive-heading">
            <div>
              <p className="section-kicker"><Archive size={14} aria-hidden="true" /> Active archive</p>
              <h2 id="archive-heading">{displaySeason} 嘉宾档案</h2>
            </div>
            <div className="archive-heading-actions">
              <p className="archive-count"><strong>{String(stats.total).padStart(2, '0')}</strong> profiles loaded</p>
              <button className="archive-add-button" type="button" onClick={() => setFormState({ mode: 'create', contestant: null })}>
                <Plus size={17} aria-hidden="true" /> 添加嘉宾
              </button>
            </div>
          </div>

          {isLoading ? (
            <div className="data-state-panel"><LoaderCircle className="spin" aria-hidden="true" /><strong>正在载入数据库档案</strong></div>
          ) : loadError ? (
            <div className="data-state-panel data-state-panel--error">
              <Database aria-hidden="true" />
              <strong>档案载入失败</strong><span>{loadError}</span>
              <button type="button" onClick={() => loadContestants()}><RefreshCw size={15} aria-hidden="true" /> 重试</button>
            </div>
          ) : seasonContestants.length === 0 ? (
            <div className="data-state-panel">
              <Database aria-hidden="true" /><strong>当前赛季还没有嘉宾</strong><span>可以添加一条信息暂不完整的档案。</span>
              <button type="button" onClick={() => setFormState({ mode: 'create', contestant: null })}><Plus size={15} aria-hidden="true" /> 添加嘉宾</button>
            </div>
          ) : (
            <div className="contestant-grid">
              {seasonContestants.map((contestant) => (
                <ContestantCard
                  key={contestant.id}
                  contestant={contestant}
                  onOpen={() => setSelectedContestant(contestant)}
                  onEdit={() => setFormState({ mode: 'edit', contestant })}
                  onDelete={() => handleDelete(contestant)}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="site-footer">
        <span>MATCH ARCHIVE / AUTHENTICATED DATABASE SYSTEM</span>
        <span>Values First. Metrics Follow.</span>
      </footer>

      {notification && <div className={`notification-toast notification-toast--${notification.type}`} role="status">{notification.message}</div>}
      {selectedContestant && <ContestantDetailModal contestant={selectedContestant} onClose={() => setSelectedContestant(null)} />}
      {formState && (
        <ContestantForm
          mode={formState.mode}
          contestant={formState.contestant}
          seasonOptions={seasons.filter((season) => season !== UNASSIGNED_SEASON)}
          onSave={handleSave}
          onClose={() => setFormState(null)}
        />
      )}
      {isRulesOpen && <RulesModal onClose={() => setIsRulesOpen(false)} />}
    </div>
  )
}

export default DashboardPage
