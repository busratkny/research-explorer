
const OPENALEX_API_URL = '/.netlify/functions/openalex'
export const OPENALEX_PAGE_RESULT_LIMIT = 10000

// OpenAlex'in inverted index formatındaki özetini normal metne dönüştürür.
function parseAbstract(invertedIndex) {
  if (!invertedIndex || typeof invertedIndex !== 'object' || Array.isArray(invertedIndex)) return ''

  const words = []

  Object.entries(invertedIndex).forEach(([word, positions]) => {
    if (!Array.isArray(positions)) return
    positions.forEach((position) => {
      if (Number.isSafeInteger(position) && position >= 0 && position <= 100000) words[position] = word
    })
  })

  return words.filter((word) => typeof word === 'string').join(' ')
}

function isOpenAlexWorkId(value) {
  if (typeof value !== 'string') return false
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && url.hostname === 'openalex.org' && /^\/W\d+\/?$/i.test(url.pathname)
  } catch {
    return false
  }
}

// OpenAlex API üzerinden makale arar.
export function validateSearchFilters(filters = {}) {
  const safeFilters = filters || {}
  const startYear = safeFilters.startYear === '' || safeFilters.startYear == null ? null : Number(safeFilters.startYear)
  const endYear = safeFilters.endYear === '' || safeFilters.endYear == null ? null : Number(safeFilters.endYear)
  const minimumCitations = safeFilters.minimumCitations === '' || safeFilters.minimumCitations == null ? null : Number(safeFilters.minimumCitations)

  if (startYear !== null && (!Number.isInteger(startYear) || startYear < 1 || startYear > 9999)) {
    return 'Enter a valid start year.'
  }
  if (endYear !== null && (!Number.isInteger(endYear) || endYear < 1 || endYear > 9999)) {
    return 'Enter a valid end year.'
  }
  if (startYear !== null && endYear !== null && startYear > endYear) {
    return 'Start year must be before or equal to end year.'
  }
  if (minimumCitations !== null && (!Number.isInteger(minimumCitations) || minimumCitations < 0)) {
    return 'Minimum citations must be a non-negative whole number.'
  }

  return ''
}

export async function searchWorks(searchTerm, perPage = 100, filters = {}, page = 1, options = {}) {
  filters ||= {}
  if (typeof searchTerm !== 'string' || !searchTerm.trim()) {
    return { papers: [], totalCount: 0 }
  }

  const validationError = validateSearchFilters(filters)
  if (validationError) throw new Error(validationError)
  if (!Number.isInteger(perPage) || perPage < 1 || perPage > 100) {
    throw new Error('Results per page must be between 1 and 100.')
  }
  if (!Number.isInteger(page) || page < 1) {
    throw new Error('Page number must be a positive whole number.')
  }
  if (page * perPage > OPENALEX_PAGE_RESULT_LIMIT) {
    throw new Error(`OpenAlex page navigation is limited to the first ${OPENALEX_PAGE_RESULT_LIMIT.toLocaleString()} results. Refine the search to continue.`)
  }

  const openAlexFilters = []
  if (filters.startYear) openAlexFilters.push(`from_publication_date:${String(Number(filters.startYear)).padStart(4, '0')}-01-01`)
  if (filters.endYear) openAlexFilters.push(`to_publication_date:${String(Number(filters.endYear)).padStart(4, '0')}-12-31`)
  if (filters.publicationType) openAlexFilters.push(`type:${filters.publicationType}`)
  if (filters.minimumCitations && Number(filters.minimumCitations) > 0) {
    openAlexFilters.push(`cited_by_count:>${Number(filters.minimumCitations) - 1}`)
  }
  if (filters.openAccessOnly) openAlexFilters.push('is_oa:true')

  const params = new URLSearchParams({
    search: searchTerm,
    per_page: String(perPage),
    page: String(page),
    sort: {
      relevance: 'relevance_score:desc',
      newest: 'publication_date:desc',
      oldest: 'publication_date:asc',
      mostCited: 'cited_by_count:desc',
    }[filters.sort] || 'relevance_score:desc',
  })
  if (openAlexFilters.length) params.set('filter', openAlexFilters.join(','))

  let response
  try {
    response = await fetch(`${OPENALEX_API_URL}?${params}`, { signal: options.signal })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new Error('Could not connect to OpenAlex. Check your connection and try again.', { cause: error })
  }

  if (!response.ok) {
    let detail = ''
    try {
      const errorData = await response.json()
      detail = errorData?.message || errorData?.error || ''
    } catch {
      // Keep the HTTP status as a useful fallback for non-JSON errors.
    }
    throw new Error(detail ? `OpenAlex API error: ${detail}` : `OpenAlex API error: ${response.status}`)
  }

  let data
  try {
    data = await response.json()
  } catch {
    throw new Error('OpenAlex returned an invalid response.')
  }
  if (!Array.isArray(data.results)) {
    throw new Error('OpenAlex returned an unexpected response.')
  }

  const papers = data.results
    .filter((paper) => paper && typeof paper === 'object' && isOpenAlexWorkId(paper.id))
    .map((paper) => ({
      id: paper.id,
      title: typeof paper.title === 'string' && paper.title.trim() ? paper.title : 'Untitled',
      year: Number.isInteger(paper.publication_year) && paper.publication_year > 0 ? paper.publication_year : null,
      type: typeof paper.type === 'string' ? paper.type : '',
      citations: Number.isSafeInteger(paper.cited_by_count) && paper.cited_by_count >= 0 ? paper.cited_by_count : null,
      doi: typeof paper.doi === 'string' ? paper.doi : '',
      authors: (Array.isArray(paper.authorships) ? paper.authorships : [])
        .map((item) => item?.author?.display_name)
        .filter((name) => typeof name === 'string' && name.trim()),
      abstract: parseAbstract(paper.abstract_inverted_index),
      isOpenAccess: typeof paper.open_access?.is_oa === 'boolean' ? paper.open_access.is_oa : null,
      journal: typeof paper.primary_location?.source?.display_name === 'string' && paper.primary_location.source.display_name.trim()
        ? paper.primary_location.source.display_name
        : 'Unknown source',
      topics: (Array.isArray(paper.topics) ? paper.topics : [])
        .map((topic) => topic?.display_name)
        .filter((name) => typeof name === 'string' && name.trim()),
    }))

  return {
    papers,
    totalCount: Number.isSafeInteger(data.meta?.count) && data.meta.count >= 0 ? data.meta.count : papers.length,
  }
}

export async function searchPapers(searchTerm, perPage = 10, filters = {}, page = 1) {
  const { papers } = await searchWorks(searchTerm, perPage, filters, page)
  return papers
}
