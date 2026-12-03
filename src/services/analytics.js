export function validateAnalyticsFilters(filters = {}) {
  const safeFilters = filters || {}
  const start = safeFilters.startYear === '' || safeFilters.startYear == null ? null : Number(safeFilters.startYear)
  const end = safeFilters.endYear === '' || safeFilters.endYear == null ? null : Number(safeFilters.endYear)

  if (start !== null && (!Number.isInteger(start) || start < 1 || start > 9999)) return 'Enter a valid start year.'
  if (end !== null && (!Number.isInteger(end) || end < 1 || end > 9999)) return 'Enter a valid end year.'
  if (start !== null && end !== null && start > end) return 'Start year must be before or equal to end year.'
  return ''
}

export function filterAnalyticsPapers(papers, filters = {}) {
  filters ||= {}
  const start = filters.startYear === '' ? null : Number(filters.startYear)
  const end = filters.endYear === '' ? null : Number(filters.endYear)

  return papers.filter((paper) => {
    const year = Number(paper.year)
    if (start !== null && (!Number.isInteger(year) || year < start)) return false
    if (end !== null && (!Number.isInteger(year) || year > end)) return false
    if (filters.publicationType && paper.type !== filters.publicationType) return false
    if (filters.openAccess === 'open' && paper.isOpenAccess !== true) return false
    if (filters.openAccess === 'closed' && paper.isOpenAccess !== false) return false
    if (filters.openAccess === 'unknown' && paper.isOpenAccess !== undefined && paper.isOpenAccess !== null) return false
    return true
  })
}

function median(values) {
  if (!values.length) return null
  const middle = Math.floor(values.length / 2)
  return values.length % 2
    ? values[middle]
    : (values[middle - 1] + values[middle]) / 2
}

function countItems(map) {
  return [...map.entries()]
    .sort(([, countA], [, countB]) => countB - countA)
    .map(([label, value]) => ({ label, value }))
}

export function calculateAnalytics(papers) {
  const publicationYears = new Map()
  const citationsByYear = new Map()
  const publicationTypes = new Map()
  const topicCounts = new Map()
  const citationValues = []
  let citationCountWithYear = 0
  let citationsWithYear = 0
  const accessCounts = { 'Open Access': 0, 'Not Open Access': 0, 'Not reported': 0 }
  const citationBuckets = [
    { label: '0 citations', value: 0 },
    { label: '1–9', value: 0 },
    { label: '10–49', value: 0 },
    { label: '50–99', value: 0 },
    { label: '100–499', value: 0 },
    { label: '500+', value: 0 },
  ]

  papers.forEach((paper) => {
    const year = Number(paper.year)
    if (Number.isInteger(year) && year > 0) {
      const key = String(year)
      publicationYears.set(key, (publicationYears.get(key) || 0) + 1)
      if (Number.isFinite(paper.citations) && paper.citations >= 0) {
        citationsByYear.set(key, (citationsByYear.get(key) || 0) + paper.citations)
        citationCountWithYear += 1
        citationsWithYear += paper.citations
      }
    }

    const type = paper.type || 'Unknown type'
    publicationTypes.set(type, (publicationTypes.get(type) || 0) + 1)

    if (paper.isOpenAccess === true) accessCounts['Open Access'] += 1
    else if (paper.isOpenAccess === false) accessCounts['Not Open Access'] += 1
    else accessCounts['Not reported'] += 1

    new Set(Array.isArray(paper.topics) ? paper.topics.filter(Boolean) : []).forEach((topic) => {
      topicCounts.set(topic, (topicCounts.get(topic) || 0) + 1)
    })

    if (Number.isFinite(paper.citations) && paper.citations >= 0) {
      citationValues.push(paper.citations)
      if (paper.citations === 0) citationBuckets[0].value += 1
      else if (paper.citations < 10) citationBuckets[1].value += 1
      else if (paper.citations < 50) citationBuckets[2].value += 1
      else if (paper.citations < 100) citationBuckets[3].value += 1
      else if (paper.citations < 500) citationBuckets[4].value += 1
      else citationBuckets[5].value += 1
    }
  })

  const sortedCitations = [...citationValues].sort((a, b) => a - b)
  const totalCitations = citationValues.reduce((sum, value) => sum + value, 0)
  const knownAccessCount = accessCounts['Open Access'] + accessCounts['Not Open Access']
  const byYear = (map) => [...map.entries()]
    .sort(([yearA], [yearB]) => Number(yearA) - Number(yearB))
    .map(([label, value]) => ({ label, value }))

  const topPapers = [...papers]
    .sort((paperA, paperB) => {
      const citationsA = Number.isFinite(paperA.citations) ? paperA.citations : -1
      const citationsB = Number.isFinite(paperB.citations) ? paperB.citations : -1
      return citationsB - citationsA
    })
    .slice(0, 10)

  return {
    retrievedCount: papers.length,
    years: byYear(publicationYears),
    citationsByYear: byYear(citationsByYear),
    distinctYears: publicationYears.size,
    publicationTypes: countItems(publicationTypes),
    access: Object.entries(accessCounts).map(([label, value]) => ({ label, value })),
    openAccessPercent: knownAccessCount ? (accessCounts['Open Access'] / knownAccessCount) * 100 : null,
    totalCitations,
    citationCount: citationValues.length,
    citationCountWithYear,
    citationsWithYear,
    citationCountWithoutYear: citationValues.length - citationCountWithYear,
    missingCitationCount: papers.length - citationValues.length,
    averageCitations: citationValues.length ? totalCitations / citationValues.length : null,
    medianCitations: median(sortedCitations),
    citationDistribution: citationBuckets.filter((item) => item.value > 0),
    topPapers,
    topics: countItems(topicCounts),
  }
}
