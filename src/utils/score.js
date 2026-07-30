export const SCORE_WEIGHTS = {
  appearance: 1 / 3,
  familyBackground: 1 / 3,
  capability: 1 / 3,
}

export const SCORE_DIMENSIONS = [
  { key: 'appearance', label: '颜值', shortLabel: '颜值' },
  { key: 'familyBackground', label: '家境', shortLabel: '家境' },
  { key: 'capability', label: '能力', shortLabel: '能力' },
]

export const isSecondStageUnlocked = (valuesStatus) => valuesStatus !== 'mismatch'

export const calculateOverallScore = (scores) => {
  if (!scores) return null

  const values = Object.keys(SCORE_WEIGHTS).map((dimension) => scores[dimension])
  if (values.some((value) => value === null || value === undefined || !Number.isFinite(Number(value)))) {
    return null
  }

  const total = Object.entries(SCORE_WEIGHTS).reduce(
    (sum, [dimension, weight]) => sum + scores[dimension] * weight,
    0,
  )

  return Number(total.toFixed(1))
}

export const getContestantOverallScore = (contestant) => {
  if (!isSecondStageUnlocked(contestant.valuesStatus)) return null
  return calculateOverallScore(contestant.scores)
}

export const getSeasonStats = (seasonContestants) => {
  const eligibleScores = seasonContestants
    .map(getContestantOverallScore)
    .filter((score) => score !== null)

  return {
    total: seasonContestants.length,
    matches: seasonContestants.filter((item) => item.valuesStatus === 'match').length,
    partials: seasonContestants.filter((item) => item.valuesStatus === 'partial').length,
    mismatches: seasonContestants.filter((item) => item.valuesStatus === 'mismatch').length,
    unfilled: seasonContestants.filter((item) => !item.valuesStatus).length,
    average:
      eligibleScores.length > 0
        ? Number(
            (eligibleScores.reduce((sum, score) => sum + score, 0) / eligibleScores.length).toFixed(1),
          )
        : null,
  }
}
