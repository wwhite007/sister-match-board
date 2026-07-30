import { ArrowDown, CheckCircle2, CircleAlert, CircleDashed, Equal, ShieldX } from 'lucide-react'
import ModalShell from './ModalShell.jsx'

const rules = [
  '三观是第一阶段筛选。',
  '三观符合时完整进入三维评分。',
  '三观基本符合时条件性进入三维评分，并保留观察提示。',
  '三观不符合时停止后续评分。',
  '三观未填写时允许暂存已有数据，但会显示待补充提示。',
  '颜值、家境、能力当前采用等权平均。',
  '分数只表示当前阶段的观察结果。',
]

function RulesModal({ onClose }) {
  return (
    <ModalShell onClose={onClose} labelledBy="rules-modal-title" className="rules-modal">
      <div className="rules-header">
        <p>SCORING PROTOCOL / V1.0</p>
        <h2 id="rules-modal-title">评分规则</h2>
        <span>先完成价值取向筛选，再决定是否进入量化阶段。</span>
      </div>

      <div className="rules-flow" aria-label="三观状态评分流程">
        <div className="rules-flow__source">
          <span>STAGE 01</span>
          <strong>三观状态</strong>
        </div>
        <ArrowDown className="rules-flow__arrow" aria-hidden="true" />
        <div className="rules-branches">
          <div className="rules-branch rules-branch--match">
            <CheckCircle2 aria-hidden="true" />
            <div><strong>符合</strong><span>完整解锁三维评分</span></div>
          </div>
          <div className="rules-branch rules-branch--partial">
            <CircleAlert aria-hidden="true" />
            <div><strong>基本符合</strong><span>条件解锁三维评分</span></div>
          </div>
          <div className="rules-branch rules-branch--mismatch">
            <ShieldX aria-hidden="true" />
            <div><strong>不符合</strong><span>停止后续评估</span></div>
          </div>
          <div className="rules-branch rules-branch--unfilled">
            <CircleDashed aria-hidden="true" />
            <div><strong>未填写</strong><span>暂存数据，等待补充</span></div>
          </div>
        </div>
      </div>

      <ol className="rules-list">
        {rules.map((rule, index) => (
          <li key={rule}><span>{String(index + 1).padStart(2, '0')}</span><p>{rule}</p></li>
        ))}
      </ol>

      <div className="weight-note">
        <Equal size={19} aria-hidden="true" />
        <span><strong>当前权重：</strong>颜值 1/3 · 家境 1/3 · 能力 1/3</span>
      </div>
    </ModalShell>
  )
}

export default RulesModal
