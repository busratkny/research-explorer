import { useMemo, useState } from 'react'
import Icon from './Icon'
import { AreaChart, BarChart, DonutChart, HistogramChart, StackedBarChart, TopicCards } from './AnalyticsCharts'
import { calculateAnalytics, filterAnalyticsPapers, validateAnalyticsFilters } from '../services/analytics'

const DEFAULT_FILTERS = { startYear: '', endYear: '', publicationType: '', openAccess: '' }

function formatNumber(value, digits = 0) {
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: digits }).format(value)
}

function AnalyticsCard({ title, description, action, className = '', children }) {
  return (
    <article className={`panel analytics-panel ${className}`}>
      <div className="panel-heading"><div><h3>{title}</h3>{description && <p>{description}</p>}</div>{action}</div>
      {children}
    </article>
  )
}

function AnalyticsFilters({ papers, filters, setFilters, error, onApply, onReset }) {
  const types = [...new Set(papers.map((paper) => paper.type).filter(Boolean))].sort()
  return (
    <form className="analytics-filter-panel" onSubmit={(event) => { event.preventDefault(); onApply() }}>
      <div className="analytics-filter-heading"><div><h2>Analysis filters</h2><p>These filters apply to retrieved papers on this page.</p></div><Icon name="analytics" size={20} /></div>
      <div className="analytics-filter-controls">
        <label><span>From year</span><input type="number" min="1" max="9999" step="1" value={filters.startYear} placeholder="Any" onChange={(event) => setFilters((current) => ({ ...current, startYear: event.target.value }))} /></label>
        <label><span>To year</span><input type="number" min="1" max="9999" step="1" value={filters.endYear} placeholder="Any" onChange={(event) => setFilters((current) => ({ ...current, endYear: event.target.value }))} /></label>
        <label><span>Publication type</span><select value={filters.publicationType} onChange={(event) => setFilters((current) => ({ ...current, publicationType: event.target.value }))}><option value="">All types</option>{types.map((type) => <option key={type} value={type}>{type.replaceAll('-', ' ')}</option>)}</select></label>
        <label><span>Open Access status</span><select value={filters.openAccess} onChange={(event) => setFilters((current) => ({ ...current, openAccess: event.target.value }))}><option value="">All statuses</option><option value="open">Open Access</option><option value="closed">Not Open Access</option><option value="unknown">Not reported</option></select></label>
      </div>
      {error && <p className="analytics-filter-error" role="alert">{error}</p>}
      <div className="analytics-filter-actions"><button type="submit" className="primary-button">Apply filters</button><button type="button" className="reset-filters-button" onClick={onReset}>Reset</button></div>
    </form>
  )
}

function Metric({ title, value, note, icon, tone = 'blue' }) {
  return <article className="stat-card"><div className="stat-card-heading"><p>{title}</p><span className={`metric-icon ${tone}`}><Icon name={icon} size={19} /></span></div><h2>{value}</h2><span>{note}</span></article>
}

function AnalyticsDashboard({ papers, totalCount, loading, error, query, detailed = false }) {
  const [draftFilters, setDraftFilters] = useState(DEFAULT_FILTERS)
  const [appliedFilters, setAppliedFilters] = useState(DEFAULT_FILTERS)
  const [filterError, setFilterError] = useState('')
  const [showAllTopics, setShowAllTopics] = useState(false)
  const filteredPapers = useMemo(() => filterAnalyticsPapers(papers, appliedFilters), [papers, appliedFilters])
  const stats = useMemo(() => calculateAnalytics(filteredPapers), [filteredPapers])

  function applyFilters() {
    const validationError = validateAnalyticsFilters(draftFilters)
    if (validationError) {
      setFilterError(validationError)
      return
    }
    setFilterError('')
    setAppliedFilters(draftFilters)
  }

  function resetFilters() {
    setDraftFilters(DEFAULT_FILTERS)
    setAppliedFilters(DEFAULT_FILTERS)
    setFilterError('')
    setShowAllTopics(false)
  }

  if (loading) return <section className="panel analytics-state loading-state" id="analytics" aria-live="polite">Loading analytics for “{query}”…</section>
  if (error) {
    return <section className="panel analytics-state error-message" id="analytics" role="alert"><span className="empty-state-icon"><Icon name="analytics" size={22} /></span><div><h2>Analytics could not be loaded</h2><p>{error}</p></div></section>
  }
  if (!papers.length) {
    return <section className="panel analytics-state empty-state" id="analytics"><span className="empty-state-icon"><Icon name="analytics" size={22} /></span><div><h2>No analytics to display</h2><p>This query returned no papers. Try a different search term or adjust the search filters.</p></div></section>
  }

  const topTopics = showAllTopics ? stats.topics : stats.topics.slice(0, 6)
  const topicSummary = stats.topics[0]
  const knownAccess = stats.access.filter((item) => item.label !== 'Not reported')
  const activeAnalyticsFilters = Object.values(appliedFilters).some(Boolean)

  return (
    <div className="analytics-dashboard" id="analytics">
      {detailed && <AnalyticsFilters papers={papers} filters={draftFilters} setFilters={setDraftFilters} error={filterError} onApply={applyFilters} onReset={resetFilters} />}
      <div className="analytics-intro">
        <p className="eyebrow">{detailed ? 'PUBLICATION ANALYSIS' : 'QUERY ANALYTICS'}</p>
        <p><strong>OpenAlex query total:</strong> {formatNumber(totalCount)} matching publications for “{query}”. The statistics below describe {formatNumber(filteredPapers.length)} of {formatNumber(papers.length)} papers retrieved for this query{activeAnalyticsFilters ? ' after applying the local analysis filters' : ''}; they are not global OpenAlex statistics.</p>
      </div>

      <section className="stats-grid analytics-stats" aria-label="Publication analysis KPIs">
        <Metric title="Matching publications" value={formatNumber(totalCount)} note="OpenAlex total for current search" icon="document" />
        <Metric title="Retrieved publications" value={formatNumber(stats.retrievedCount)} note={`Of ${formatNumber(papers.length)} retrieved works`} icon="library" tone="green" />
        <Metric title="Total citations" value={formatNumber(stats.totalCitations)} note={`${formatNumber(stats.missingCitationCount)} papers lack citation values`} icon="citation" />
        <Metric title="Average citations" value={stats.averageCitations === null ? 'N/A' : formatNumber(stats.averageCitations, 1)} note={`Median ${stats.medianCitations === null ? 'N/A' : formatNumber(stats.medianCitations, 1)} · ${formatNumber(stats.citationCount)} reported`} icon="analytics" tone="green" />
        <Metric title="Open Access" value={stats.openAccessPercent === null ? 'N/A' : `${formatNumber(stats.openAccessPercent, 1)}%`} note={`${formatNumber(knownAccess[0]?.value || 0)} of ${formatNumber(knownAccess.reduce((sum, item) => sum + item.value, 0))} papers with known status`} icon="access" />
        <Metric title="Publication years" value={formatNumber(stats.distinctYears)} note="Distinct years in filtered results" icon="analytics" tone="green" />
      </section>

      <section className="content-grid analytics-grid">
        <AnalyticsCard title="Publications by year" description="Retrieved works with a reported publication year"><BarChart items={stats.years} label="Publications" /></AnalyticsCard>
        {detailed
          ? <AnalyticsCard title="Citations by year" description={`Annual totals for ${formatNumber(stats.citationCountWithYear)} retrieved works, summing ${formatNumber(stats.citationsWithYear)} citations`}><AreaChart items={stats.citationsByYear} />{stats.citationCountWithoutYear > 0 && <p className="chart-footnote">{formatNumber(stats.citationCountWithoutYear)} works have citation data but no publication year, so they are included in the total-citations KPI and omitted from this year chart.</p>}</AnalyticsCard>
          : <AnalyticsCard title="Publication types" description="Retrieved works grouped by OpenAlex type"><BarChart items={stats.publicationTypes} horizontal showPercent label="papers" /></AnalyticsCard>}
      </section>

      {detailed ? (
        <>
          <section className="content-grid analytics-grid">
            <AnalyticsCard title="Publication types" description="Retrieved works; values include count and share"><BarChart items={stats.publicationTypes} horizontal showPercent label="papers" /></AnalyticsCard>
            <AnalyticsCard title="Open Access status" description="Retrieved papers; unknown values are included separately"><DonutChart items={stats.access} label="Open Access status" /></AnalyticsCard>
          </section>
          <section className="content-grid analytics-grid">
            <AnalyticsCard title="Citation distribution" description={`Citation intervals for ${formatNumber(stats.citationCount)} retrieved works with reported values`}><HistogramChart items={stats.citationDistribution} label="Papers" />{stats.missingCitationCount > 0 && <p className="chart-footnote">{formatNumber(stats.missingCitationCount)} retrieved papers have no citation value; they are excluded from the histogram, not counted as zero citations.</p>}</AnalyticsCard>
            <AnalyticsCard title="Most cited papers" description="Top 10 among the filtered retrieved papers" className="top-papers-panel">
              {stats.topPapers.length ? <ol className="most-cited-list">{stats.topPapers.map((paper) => <li key={paper.id}><span title={paper.title || 'Untitled'}>{paper.title || 'Untitled'}</span><strong>{Number.isFinite(paper.citations) ? `${formatNumber(paper.citations)} citations` : 'Citation count unavailable'}</strong></li>)}</ol> : <p className="analytics-empty">No papers match the selected filters.</p>}
            </AnalyticsCard>
          </section>
          <section className="content-grid analytics-grid">
            <AnalyticsCard title="Top OpenAlex topics" description="Most frequent topics in the filtered retrieved papers" action={stats.topics.length > 6 && <button className="topic-expand-button" type="button" aria-expanded={showAllTopics} onClick={() => setShowAllTopics((value) => !value)}>{showAllTopics ? 'Show less' : `Show all ${stats.topics.length}`}</button>}><TopicCards items={topTopics} /></AnalyticsCard>
            <AnalyticsCard title="Topic summary" description={`Current query: ${query}`} className="topic-summary">
              <p>{topicSummary ? <><strong>{topicSummary.label}</strong> is the most frequent topic, associated with {formatNumber(topicSummary.value)} retrieved papers.</> : 'No topic summary is available for these papers.'}</p>
              <small>OpenAlex topic data is counted once per paper and reflects only the retrieved results.</small>
            </AnalyticsCard>
          </section>
        </>
      ) : (
        <section className="content-grid analytics-grid">
          <AnalyticsCard title="Most cited papers" description="Among retrieved results"><ol className="most-cited-list">{stats.topPapers.slice(0, 5).map((paper) => <li key={paper.id}><span title={paper.title || 'Untitled'}>{paper.title || 'Untitled'}</span><strong>{Number.isFinite(paper.citations) ? `${formatNumber(paper.citations)} citations` : 'Citation count unavailable'}</strong></li>)}</ol></AnalyticsCard>
          <AnalyticsCard title="Open Access status" description="Retrieved works; unknown values shown separately"><StackedBarChart items={stats.access} label="Open Access status" /></AnalyticsCard>
        </section>
      )}
    </div>
  )
}

export default AnalyticsDashboard
