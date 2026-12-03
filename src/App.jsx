import { useEffect, useRef, useState } from 'react'
import { OPENALEX_PAGE_RESULT_LIMIT, searchWorks, validateSearchFilters } from './services/openAlexService'
import { loadFavorites, saveFavorites } from './services/favoritesStorage'
import AnalyticsDashboard from './components/AnalyticsDashboard'
import Icon from './components/Icon'
import Pagination from './components/Pagination'
import PaperCard from './components/PaperCard'
import PaperDetails from './components/PaperDetails'
import SearchPanel from './components/SearchPanel'
import './App.css'

const DEFAULT_SEARCH_FILTERS = {
  startYear: '',
  endYear: '',
  publicationType: '',
  minimumCitations: '',
  openAccessOnly: false,
  sort: 'relevance',
}

const INITIAL_QUERY = 'Krabbe disease'
const DASHBOARD_PREVIEW_SIZE = 5

function formatNumber(value) {
  return new Intl.NumberFormat().format(value)
}

function App() {
  const [papers, setPapers] = useState([])
  const [totalCount, setTotalCount] = useState(0)
  const [dashboardQuery, setDashboardQuery] = useState(INITIAL_QUERY)
  const [analyticsLoading, setAnalyticsLoading] = useState(true)
  const [analyticsError, setAnalyticsError] = useState('')

  const [searchResults, setSearchResults] = useState([])
  const [searchTotalCount, setSearchTotalCount] = useState(0)
  const [resultsQuery, setResultsQuery] = useState(INITIAL_QUERY)
  const [resultsFilters, setResultsFilters] = useState(DEFAULT_SEARCH_FILTERS)
  const [searchLoading, setSearchLoading] = useState(true)
  const [searchError, setSearchError] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const [searchTerm, setSearchTerm] = useState(INITIAL_QUERY)
  const [draftFilters, setDraftFilters] = useState(DEFAULT_SEARCH_FILTERS)
  const [appliedFilters, setAppliedFilters] = useState(DEFAULT_SEARCH_FILTERS)
  const [filterError, setFilterError] = useState('')
  const [favorites, setFavorites] = useState(loadFavorites)
  const [selectedPaper, setSelectedPaper] = useState(null)
  const [activeNav, setActiveNav] = useState('dashboard')
  const searchRequestSequence = useRef(0)
  const activeSearchController = useRef(null)

  useEffect(() => {
    saveFavorites(favorites)
  }, [favorites])

  useEffect(() => {
    const requestId = searchRequestSequence.current + 1
    searchRequestSequence.current = requestId
    const controller = new AbortController()
    activeSearchController.current = controller

    async function loadInitialResults() {
      try {
        const response = await searchWorks(INITIAL_QUERY, 100, DEFAULT_SEARCH_FILTERS, 1, { signal: controller.signal })
        if (controller.signal.aborted || searchRequestSequence.current !== requestId) return
        setPapers(response.papers)
        setTotalCount(response.totalCount)
        setSearchResults(response.papers.slice(0, 10))
        setSearchTotalCount(response.totalCount)
      } catch (err) {
        if (controller.signal.aborted || searchRequestSequence.current !== requestId) return
        setAnalyticsError(err.message)
        setSearchError(err.message)
      } finally {
        if (searchRequestSequence.current === requestId) {
          setAnalyticsLoading(false)
          setSearchLoading(false)
          activeSearchController.current = null
        }
      }
    }

    loadInitialResults()
    return () => {
      controller.abort()
      if (activeSearchController.current === controller) activeSearchController.current = null
    }
  }, [])

  useEffect(() => () => {
    searchRequestSequence.current += 1
    activeSearchController.current?.abort()
    activeSearchController.current = null
  }, [])

  function toggleFavorite(paper) {
    setFavorites((currentFavorites) => {
      const isFavorite = currentFavorites.some((favorite) => favorite.id === paper.id)
      return isFavorite
        ? currentFavorites.filter((favorite) => favorite.id !== paper.id)
        : [...currentFavorites, paper]
    })
  }

  async function runSearch(term, filters, options = {}) {
    const {
      nextPage = 1,
      nextPageSize = pageSize,
      refreshAnalytics = false,
    } = options
    const validationError = validateSearchFilters(filters)

    if (validationError) {
      setFilterError(validationError)
      return
    }
    if (typeof term !== 'string' || !term.trim()) {
      searchRequestSequence.current += 1
      activeSearchController.current?.abort()
      activeSearchController.current = null
      setSearchError('Enter a search term to continue.')
      setSearchLoading(false)
      setAnalyticsLoading(false)
      return
    }

    setFilterError('')
    setSearchError('')
    setSearchLoading(true)
    if (refreshAnalytics) {
      setAnalyticsError('')
      setAnalyticsLoading(true)
    }

    const requestId = searchRequestSequence.current + 1
    searchRequestSequence.current = requestId
    activeSearchController.current?.abort()
    const controller = new AbortController()
    activeSearchController.current = controller

    try {
      const response = await searchWorks(term, nextPageSize, filters, nextPage, { signal: controller.signal })
      if (controller.signal.aborted || searchRequestSequence.current !== requestId) return
      setSearchResults(response.papers)
      setSearchTotalCount(response.totalCount)
      setResultsQuery(term)
      setResultsFilters(filters)
      setPage(nextPage)

      if (refreshAnalytics) {
        setPapers(response.papers)
        setTotalCount(response.totalCount)
        setDashboardQuery(term)
      }
    } catch (err) {
      if (controller.signal.aborted || searchRequestSequence.current !== requestId) return
      setSearchError(err.message)
      if (refreshAnalytics) setAnalyticsError(err.message)
    } finally {
      if (searchRequestSequence.current === requestId) {
        setSearchLoading(false)
        if (refreshAnalytics) setAnalyticsLoading(false)
        activeSearchController.current = null
      }
    }
  }

  function openSection(section) {
    setSelectedPaper(null)
    setActiveNav(section)

    if (section === 'search') {
      runSearch(searchTerm, appliedFilters, { nextPage: 1, nextPageSize: pageSize })
    }
  }

  function openAllPapers() {
    setSelectedPaper(null)
    setSearchTerm(dashboardQuery)
    setActiveNav('search')
    runSearch(dashboardQuery, appliedFilters, { nextPage: 1, nextPageSize: pageSize })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function handleSearch(event) {
    event.preventDefault()
    setActiveNav('search')
    runSearch(searchTerm, appliedFilters, { nextPage: 1, refreshAnalytics: true })
  }

  function applyFilters() {
    const validationError = validateSearchFilters(draftFilters)
    if (validationError) {
      setFilterError(validationError)
      return
    }
    setAppliedFilters(draftFilters)
    setActiveNav('search')
    runSearch(searchTerm, draftFilters, { nextPage: 1, refreshAnalytics: true })
  }

  function resetFilters() {
    setDraftFilters(DEFAULT_SEARCH_FILTERS)
    setAppliedFilters(DEFAULT_SEARCH_FILTERS)
    setActiveNav('search')
    runSearch(searchTerm, DEFAULT_SEARCH_FILTERS, { nextPage: 1, refreshAnalytics: true })
  }

  function changePage(nextPage) {
    runSearch(resultsQuery, resultsFilters, { nextPage })
  }

  function changePageSize(event) {
    const nextPageSize = Number(event.target.value)
    setPageSize(nextPageSize)
    runSearch(resultsQuery, resultsFilters, { nextPage: 1, nextPageSize })
  }

  const activeFilterLabels = []
  if (appliedFilters.startYear) activeFilterLabels.push(`From ${appliedFilters.startYear}`)
  if (appliedFilters.endYear) activeFilterLabels.push(`Through ${appliedFilters.endYear}`)
  if (appliedFilters.publicationType) activeFilterLabels.push(appliedFilters.publicationType.replaceAll('-', ' '))
  if (appliedFilters.minimumCitations !== '') activeFilterLabels.push(`${appliedFilters.minimumCitations}+ citations`)
  if (appliedFilters.openAccessOnly) activeFilterLabels.push('Open Access only')
  if (appliedFilters.sort !== 'relevance') {
    activeFilterLabels.push({ newest: 'Newest first', oldest: 'Oldest first', mostCited: 'Most cited first' }[appliedFilters.sort])
  }

  const currentPage = selectedPaper
    ? 'Paper details'
    : activeNav === 'library'
      ? 'My Library'
      : activeNav === 'search'
        ? 'Search Papers'
        : activeNav === 'analytics'
          ? 'Analytics'
          : 'Dashboard'
  const currentTitle = currentPage === 'Paper details' ? 'Paper details' : currentPage
  const totalPages = Math.max(1, Math.ceil(Math.min(searchTotalCount, OPENALEX_PAGE_RESULT_LIMIT) / pageSize))
  const firstRecord = searchResults.length ? ((page - 1) * pageSize) + 1 : 0
  const lastRecord = ((page - 1) * pageSize) + searchResults.length

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">R</div>
          <span>Research<span className="brand-light">Explorer</span></span>
        </div>

        <div className="menu-label">WORKSPACE</div>
        <nav className="navigation" aria-label="Main navigation">
          <a className={`nav-link${activeNav === 'dashboard' ? ' active' : ''}`} href="#dashboard" aria-label="Dashboard" title="Dashboard" aria-current={activeNav === 'dashboard' ? 'page' : undefined} onClick={() => openSection('dashboard')}><Icon name="dashboard" /><span className="nav-label">Dashboard</span></a>
          <a className={`nav-link${activeNav === 'search' ? ' active' : ''}`} href="#search" aria-label="Search Papers" title="Search Papers" aria-current={activeNav === 'search' ? 'page' : undefined} onClick={() => openSection('search')}><Icon name="search" /><span className="nav-label">Search Papers</span></a>
          <a className={`nav-link${activeNav === 'library' ? ' active' : ''}`} href="#library" aria-label="My Library" title="My Library" aria-current={activeNav === 'library' ? 'page' : undefined} onClick={() => openSection('library')}><Icon name="library" /><span className="nav-label">My Library</span></a>
          <a className={`nav-link${activeNav === 'analytics' ? ' active' : ''}`} href="#analytics" aria-label="Analytics" title="Analytics" aria-current={activeNav === 'analytics' ? 'page' : undefined} onClick={() => openSection('analytics')}><Icon name="analytics" /><span className="nav-label">Analytics</span></a>
        </nav>

        <div className="sidebar-bottom">
          <div className="menu-label">YOUR RESEARCH</div>
          <div className="research-note"><span className="note-dot" />Biomedical Research</div>
          <div className="profile">
            <div className="avatar">RE</div>
            <div><strong>Researcher</strong><small>Personal workspace</small></div>
          </div>
        </div>
      </aside>

      <main className="main-content" id="dashboard">
        <header className="topbar">
          <div className="breadcrumb">Workspace / <strong>{currentPage}</strong></div>
          <div className="topbar-right"><span className="status-dot" /><span>OpenAlex connected</span><div className="top-avatar">RE</div></div>
        </header>

        <section className="page-heading">
          <div>
            <p className="eyebrow">{activeNav === 'dashboard' ? 'RESEARCH OVERVIEW' : activeNav === 'search' ? 'PUBLICATION DISCOVERY' : activeNav === 'library' ? 'SAVED RESEARCH' : 'RESEARCH INSIGHTS'}</p>
            <h1>{currentTitle}</h1>
            <p className="subtitle">
              {activeNav === 'dashboard' && 'Discover, organize and analyze scientific publications.'}
              {activeNav === 'analytics' && `Analytics for ${dashboardQuery}.`}
              {activeNav === 'library' && 'Your saved scientific publications.'}
              {activeNav === 'search' && 'Search OpenAlex and explore matching publications.'}
              {selectedPaper && 'Publication information and abstract.'}
            </p>
          </div>
          {activeNav === 'dashboard' && !selectedPaper && (
            <button className="primary-button explore-button" type="button" onClick={() => openSection('search')}>
              <Icon name="search" size={17} />Explore papers
            </button>
          )}
        </section>

        {selectedPaper ? (
          <section className="panel papers-panel detail-panel">
            <PaperDetails paper={selectedPaper} onBack={() => setSelectedPaper(null)} />
          </section>
        ) : activeNav === 'dashboard' ? (
          <>
            <AnalyticsDashboard papers={papers} totalCount={totalCount} loading={analyticsLoading} error={analyticsError} query={dashboardQuery} />
            <section className="panel papers-panel" id="library">
              <div className="panel-heading">
                <div>
                  <h3>Recent Research Papers</h3>
                  <p className="paper-results-summary">
                    {analyticsLoading
                      ? 'Loading papers...'
                      : analyticsError
                        ? 'Recent papers are unavailable.'
                        : `Showing ${Math.min(DASHBOARD_PREVIEW_SIZE, papers.length)} of ${formatNumber(papers.length)} retrieved papers for “${dashboardQuery}” · ${formatNumber(totalCount)} OpenAlex matches`}
                  </p>
                </div>
                <button className="view-all-button" type="button" onClick={openAllPapers} disabled={analyticsLoading}>
                  View All Papers<Icon name="search" size={16} />
                </button>
              </div>
              <div className="paper-list">
                {analyticsLoading && <p className="loading-state">Loading research papers...</p>}
                {!analyticsLoading && analyticsError && <div className="empty-state error-state" role="alert"><span className="empty-state-icon"><Icon name="analytics" /></span><div><strong>Could not load papers</strong><p>{analyticsError}</p></div></div>}
                {!analyticsLoading && !analyticsError && papers.length === 0 && <div className="empty-state"><span className="empty-state-icon"><Icon name="document" /></span><div><strong>No papers found</strong><p>Try another search to see recent papers here.</p></div></div>}
                {!analyticsLoading && !analyticsError && papers.slice(0, DASHBOARD_PREVIEW_SIZE).map((paper) => (
                  <PaperCard key={paper.id} paper={paper} isFavorite={favorites.some((favorite) => favorite.id === paper.id)} onToggleFavorite={toggleFavorite} onSelect={setSelectedPaper} />
                ))}
              </div>
            </section>
          </>
        ) : activeNav === 'analytics' ? (
          <AnalyticsDashboard papers={papers} totalCount={totalCount} loading={analyticsLoading} error={analyticsError} query={dashboardQuery} detailed />
        ) : activeNav === 'library' ? (
          <section className="panel papers-panel" id="library">
            <div className="panel-heading">
              <div><h3>Saved Papers</h3><p className="paper-results-summary">{formatNumber(favorites.length)} saved paper{favorites.length === 1 ? '' : 's'}</p></div>
            </div>
            <div className="paper-list">
              {favorites.length === 0 && <div className="empty-state"><span className="empty-state-icon"><Icon name="library" /></span><div><strong>Your library is empty</strong><p>Save papers with the star button to find them here.</p></div></div>}
              {favorites.map((paper) => (
                <PaperCard key={paper.id} paper={paper} isFavorite onToggleFavorite={toggleFavorite} onSelect={setSelectedPaper} />
              ))}
            </div>
          </section>
        ) : (
          <>
            <SearchPanel
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              draftFilters={draftFilters}
              setDraftFilters={setDraftFilters}
              onSearch={handleSearch}
              onApplyFilters={applyFilters}
              onResetFilters={resetFilters}
              loading={searchLoading}
              filterError={filterError}
              activeFilterLabels={activeFilterLabels}
            />
            <section className="panel papers-panel search-results-panel" id="search-results">
              <div className="panel-heading search-results-heading">
                <div>
                  <h2>Search Results</h2>
                  <p className="results-description">
                    {searchLoading
                      ? `Searching OpenAlex for “${searchTerm}”…`
                      : `Showing ${firstRecord}–${lastRecord} of ${formatNumber(searchTotalCount)} OpenAlex matching records for “${resultsQuery}”`}
                  </p>
                </div>
                <label className="page-size-control">
                  <span>Results per page</span>
                  <select value={pageSize} onChange={changePageSize} disabled={searchLoading}>
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                    <option value={50}>50</option>
                  </select>
                </label>
              </div>
              <p className="retrieved-count" aria-live="polite">
                {searchLoading
                  ? 'Results are loading.'
                  : `${formatNumber(searchResults.length)} record${searchResults.length === 1 ? '' : 's'} retrieved on this page · ${formatNumber(searchTotalCount)} total matches reported by OpenAlex`}
              </p>
              <div className="paper-list search-result-list">
                {searchLoading && <p className="loading-state">Loading search results...</p>}
                {!searchLoading && searchError && <div className="empty-state error-state" role="alert"><span className="empty-state-icon"><Icon name="analytics" /></span><div><strong>Search could not be completed</strong><p>{searchError}</p></div></div>}
                {!searchLoading && !searchError && searchResults.length === 0 && <div className="empty-state"><span className="empty-state-icon"><Icon name="document" /></span><div><strong>No matching papers</strong><p>Try broadening the query or resetting some filters.</p></div></div>}
                {!searchLoading && !searchError && searchResults.map((paper) => (
                  <PaperCard key={paper.id} paper={paper} isFavorite={favorites.some((favorite) => favorite.id === paper.id)} onToggleFavorite={toggleFavorite} onSelect={setSelectedPaper} />
                ))}
              </div>
              {!searchLoading && !searchError && searchResults.length > 0 && (
                <div className="results-pagination-row">
                  <p>Page {page} of {totalPages}</p>
                  <Pagination page={page} totalPages={totalPages} onPageChange={changePage} />
                </div>
              )}
              {!searchLoading && !searchError && searchTotalCount > OPENALEX_PAGE_RESULT_LIMIT && <p className="pagination-limit-note">OpenAlex page navigation reaches the first {formatNumber(OPENALEX_PAGE_RESULT_LIMIT)} matching records. Refine your query or filters to narrow the results.</p>}
            </section>
          </>
        )}
      </main>
    </div>
  )
}

export default App
