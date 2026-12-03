function SearchPanel({
  searchTerm,
  setSearchTerm,
  draftFilters,
  setDraftFilters,
  onSearch,
  onApplyFilters,
  onResetFilters,
  loading,
  filterError,
  activeFilterLabels,
}) {
  function updateFilter(name, value) {
    setDraftFilters((current) => ({ ...current, [name]: value }))
  }

  return (
    <section className="search-section" id="search">
      <div className="search-section-heading">
        <p className="eyebrow">OPENALEX DISCOVERY</p>
        <h2>Search scientific papers</h2>
        <p>Search publications, then refine the results with filters.</p>
      </div>

      <form className="search-form" onSubmit={onSearch}>
        <div className="search-query-row">
          <label className="visually-hidden" htmlFor="paper-search-query">Search topic</label>
          <input
            id="paper-search-query"
            type="search"
            required
            placeholder="Enter a disease, author, or research topic..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
          <button type="submit" className="primary-button" disabled={loading}>
            {loading ? 'Searching...' : 'Search'}
          </button>
        </div>

        <fieldset className="filter-panel">
          <legend>Advanced filters</legend>
          <div className="filter-grid">
            <label className="filter-field">
              <span>From year</span>
              <input type="number" min="1" max="9999" step="1" inputMode="numeric" value={draftFilters.startYear} onChange={(event) => updateFilter('startYear', event.target.value)} placeholder="Any" />
            </label>
            <label className="filter-field">
              <span>To year</span>
              <input type="number" min="1" max="9999" step="1" inputMode="numeric" value={draftFilters.endYear} onChange={(event) => updateFilter('endYear', event.target.value)} placeholder="Any" />
            </label>
            <label className="filter-field">
              <span>Publication type</span>
              <select value={draftFilters.publicationType} onChange={(event) => updateFilter('publicationType', event.target.value)}>
                <option value="">Any type</option>
                <option value="article">Article</option>
                <option value="review">Review</option>
                <option value="book-chapter">Book chapter</option>
                <option value="proceedings-article">Conference paper</option>
                <option value="preprint">Preprint</option>
                <option value="book">Book</option>
                <option value="dataset">Dataset</option>
                <option value="dissertation">Dissertation</option>
                <option value="report">Report</option>
              </select>
            </label>
            <label className="filter-field">
              <span>Minimum citations</span>
              <input type="number" min="0" step="1" inputMode="numeric" value={draftFilters.minimumCitations} onChange={(event) => updateFilter('minimumCitations', event.target.value)} placeholder="Any" />
            </label>
            <label className="filter-field">
              <span>Sort results</span>
              <select value={draftFilters.sort} onChange={(event) => updateFilter('sort', event.target.value)}>
                <option value="relevance">Relevance</option>
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="mostCited">Most cited first</option>
              </select>
            </label>
          </div>
          <label className="open-access-filter">
            <input type="checkbox" checked={draftFilters.openAccessOnly} onChange={(event) => updateFilter('openAccessOnly', event.target.checked)} />
            <span>Open Access only</span>
          </label>
          {filterError && <p className="filter-error" role="alert">{filterError}</p>}
          <div className="filter-actions">
            <button type="button" className="primary-button" onClick={onApplyFilters} disabled={loading}>Apply Filters</button>
            <button type="button" className="reset-filters-button" onClick={onResetFilters} disabled={loading}>Reset Filters</button>
          </div>
          {activeFilterLabels.length > 0 && (
            <div className="active-filters" aria-label="Currently applied filters">
              <strong>Active filters</strong>
              {activeFilterLabels.map((label) => <span className="filter-chip" key={label}>{label}</span>)}
            </div>
          )}
        </fieldset>
      </form>
    </section>
  )
}

export default SearchPanel
