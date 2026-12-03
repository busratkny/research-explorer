const FAVORITES_STORAGE_KEY = 'research-explorer-favorites'

function isOpenAlexWorkId(value) {
  if (typeof value !== 'string') return false
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && url.hostname === 'openalex.org' && /^\/W\d+\/?$/i.test(url.pathname)
  } catch {
    return false
  }
}

export function loadFavorites() {
  try {
    const storedFavorites = localStorage.getItem(FAVORITES_STORAGE_KEY)
    if (!storedFavorites) return []
    const favorites = JSON.parse(storedFavorites)
    if (!Array.isArray(favorites)) return []

    const uniqueFavorites = new Map()
    favorites
      .filter((paper) => paper && isOpenAlexWorkId(paper.id))
      .forEach((paper) => {
        if (uniqueFavorites.has(paper.id)) return
        uniqueFavorites.set(paper.id, {
          id: paper.id,
          title: typeof paper.title === 'string' ? paper.title : 'Untitled',
          authors: Array.isArray(paper.authors)
            ? paper.authors.filter((author) => typeof author === 'string')
            : [],
          year: typeof paper.year === 'number' || typeof paper.year === 'string' ? paper.year : null,
          type: typeof paper.type === 'string' ? paper.type : '',
          citations: Number.isSafeInteger(paper.citations) && paper.citations >= 0 ? paper.citations : null,
          doi: typeof paper.doi === 'string' ? paper.doi : '',
          abstract: typeof paper.abstract === 'string' ? paper.abstract : '',
          journal: typeof paper.journal === 'string' ? paper.journal : '',
          isOpenAccess: typeof paper.isOpenAccess === 'boolean' ? paper.isOpenAccess : null,
        })
      })
    return [...uniqueFavorites.values()]
  } catch {
    return []
  }
}

export function saveFavorites(favorites) {
  try {
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites))
  } catch {
    // Favorites remain available in memory if browser storage is unavailable.
  }
}
