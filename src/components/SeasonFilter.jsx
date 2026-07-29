import { ChevronRight } from 'lucide-react'

function SeasonFilter({ seasons, selectedSeason, seasonCounts, onChange }) {
  return (
    <nav className="season-filter" aria-label="赛季筛选">
      <div className="season-track" aria-hidden="true" />
      {seasons.map((season, index) => {
        const isSelected = season === selectedSeason
        return (
          <div className="season-step" key={season}>
            <button
              type="button"
              className={`season-button ${isSelected ? 'is-selected' : ''}`}
              onClick={() => onChange(season)}
              aria-pressed={isSelected}
            >
              <span className="season-sequence">0{index + 1}</span>
              <span className="season-name">{season}</span>
              <span className="season-meta">{seasonCounts[season]} PROFILE{seasonCounts[season] === 1 ? '' : 'S'}</span>
              <span className="season-node" aria-hidden="true" />
            </button>
            {index < seasons.length - 1 && <ChevronRight className="season-chevron" size={18} aria-hidden="true" />}
          </div>
        )
      })}
    </nav>
  )
}

export default SeasonFilter
