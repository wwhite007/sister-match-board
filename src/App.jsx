import { useEffect, useMemo, useState } from 'react'
import { Archive, Radio } from 'lucide-react'
import { contestants } from './data/contestants.js'
import { getSeasonStats } from './utils/score.js'
import Header from './components/Header.jsx'
import HeroStats from './components/HeroStats.jsx'
import SeasonFilter from './components/SeasonFilter.jsx'
import ContestantCard from './components/ContestantCard.jsx'
import ContestantModal from './components/ContestantModal.jsx'
import RulesModal from './components/RulesModal.jsx'

const getSeasonNumber = (season) => Number(season.replace(/\D/g, ''))

function App() {
  const seasons = useMemo(
    () => [...new Set(contestants.map((item) => item.season))].sort(
      (a, b) => getSeasonNumber(a) - getSeasonNumber(b),
    ),
    [],
  )

  const [selectedSeason, setSelectedSeason] = useState(seasons.at(-1))
  const [selectedContestant, setSelectedContestant] = useState(null)
  const [isRulesOpen, setIsRulesOpen] = useState(false)
  const [theme, setTheme] = useState(() => localStorage.getItem('match-archive-theme') || 'dark')

  const seasonContestants = useMemo(
    () => contestants.filter((item) => item.season === selectedSeason),
    [selectedSeason],
  )

  const seasonCounts = useMemo(
    () => Object.fromEntries(
      seasons.map((season) => [season, contestants.filter((item) => item.season === season).length]),
    ),
    [seasons],
  )

  const stats = useMemo(() => getSeasonStats(seasonContestants), [seasonContestants])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('match-archive-theme', theme)
  }, [theme])

  const handleSeasonChange = (season) => {
    setSelectedSeason(season)
    setSelectedContestant(null)
  }

  return (
    <div className="app-shell">
      <Header
        currentSeason={selectedSeason}
        theme={theme}
        onThemeChange={() => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))}
        onRulesOpen={() => setIsRulesOpen(true)}
      />

      <main>
        <HeroStats currentSeason={selectedSeason} stats={stats} />

        <section className="season-section page-section" aria-labelledby="season-heading">
          <div className="section-heading-row">
            <div>
              <p className="section-kicker"><Radio size={14} aria-hidden="true" /> Season signal</p>
              <h2 id="season-heading">选择观测赛季</h2>
            </div>
            <p className="section-note">档案按时间归档，切换后统计与嘉宾面板将同步刷新。</p>
          </div>
          <SeasonFilter
            seasons={seasons}
            selectedSeason={selectedSeason}
            seasonCounts={seasonCounts}
            onChange={handleSeasonChange}
          />
        </section>

        <section className="archive-section page-section" aria-labelledby="archive-heading">
          <div className="section-heading-row archive-heading">
            <div>
              <p className="section-kicker"><Archive size={14} aria-hidden="true" /> Active archive</p>
              <h2 id="archive-heading">{selectedSeason} 嘉宾档案</h2>
            </div>
            <p className="archive-count"><strong>{String(stats.total).padStart(2, '0')}</strong> profiles loaded</p>
          </div>

          <div className="contestant-grid">
            {seasonContestants.map((contestant) => (
              <ContestantCard
                key={contestant.id}
                contestant={contestant}
                onOpen={() => setSelectedContestant(contestant)}
              />
            ))}
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <span>MATCH ARCHIVE / LOCAL MOCK SYSTEM</span>
        <span>Values First. Metrics Follow.</span>
      </footer>

      {selectedContestant && (
        <ContestantModal
          contestant={selectedContestant}
          onClose={() => setSelectedContestant(null)}
        />
      )}
      {isRulesOpen && <RulesModal onClose={() => setIsRulesOpen(false)} />}
    </div>
  )
}

export default App
