import { ArrowDown, CheckCircle2, CircleDashed, Gauge, ShieldAlert, Sparkles, UsersRound } from 'lucide-react'

const statItems = [
  { key: 'total', label: '嘉宾数量', icon: UsersRound, suffix: '位' },
  { key: 'matches', label: '三观符合', icon: CheckCircle2, suffix: '位' },
  { key: 'partials', label: '基本符合', icon: ShieldAlert, suffix: '位' },
  { key: 'mismatches', label: '不符合', icon: ShieldAlert, suffix: '位' },
  { key: 'unfilled', label: '三观未填写', icon: CircleDashed, suffix: '位' },
]

function HeroStats({ currentSeason, stats }) {
  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="hero-grid-glow" aria-hidden="true" />
      <div className="hero-copy">
        <div className="hero-live-line">
          <span className="live-dot" aria-hidden="true" />
          ARCHIVE SIGNAL / {currentSeason}
        </div>
        <p className="hero-index">VOL. {currentSeason.replace('S', '').padStart(2, '0')}</p>
        <h1 id="hero-title">
          <span>MATCH</span>
          <span className="title-outline">ARCHIVE</span>
        </h1>
        <div className="hero-cn-title">
          <span>虚拟嘉宾匹配系统</span>
          <Sparkles size={18} aria-hidden="true" />
        </div>
        <p className="hero-tagline">Values First. Metrics Follow.</p>
        <p className="hero-principle">三观优先，指标随后。</p>
      </div>

      <div className="hero-console">
        <div className="console-header">
          <span>SEASON METRICS</span>
          <span className="system-online">SYSTEM ONLINE</span>
        </div>
        <div className="stats-grid">
          {statItems.map(({ key, label, icon: Icon, suffix }) => (
            <div className={`stat-cell stat-cell--${key}`} key={key}>
              <div className="stat-label"><Icon size={15} aria-hidden="true" /> {label}</div>
              <div className="stat-value">{String(stats[key]).padStart(2, '0')}<small>{suffix}</small></div>
            </div>
          ))}
          <div className="stat-cell stat-cell--average">
            <div className="stat-label"><Gauge size={15} aria-hidden="true" /> 赛季平均综合分</div>
            <div className="stat-value">
              {stats.average === null ? '--' : stats.average.toFixed(1)}
              <small>/ 10</small>
            </div>
          </div>
        </div>

        <div className="stage-flow" aria-label="两阶段评分流程">
          <div className="stage-node stage-node--active">
            <span>STAGE 01</span>
            <strong>三观筛选</strong>
            <small>VALUES GATE</small>
          </div>
          <div className="stage-arrow"><ArrowDown size={18} aria-hidden="true" /></div>
          <div className="stage-node">
            <span>STAGE 02</span>
            <strong>颜值 / 家境 / 能力</strong>
            <small>METRIC SCAN</small>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HeroStats
