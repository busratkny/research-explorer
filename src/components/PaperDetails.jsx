import Icon from './Icon'

function normalizeDoiLink(doi) {
  if (typeof doi !== 'string' || !doi.trim()) return ''
  let value = doi.trim().replace(/^doi:\s*/i, '')
  if (/^https?:\/\//i.test(value)) {
    try {
      const url = new URL(value)
      if (url.protocol !== 'https:' || !['doi.org', 'dx.doi.org'].includes(url.hostname.toLowerCase())) return ''
      value = decodeURIComponent(url.pathname.replace(/^\//, ''))
    } catch {
      return ''
    }
  }
  if (!/^10\.\d{4,9}\/\S+$/i.test(value)) return ''
  return `https://doi.org/${value.split('/').map(encodeURIComponent).join('/')}`
}

function PaperDetails({ paper, onBack }) {
  const doiUrl = normalizeDoiLink(paper.doi)

  return (
    <section className="paper-details" aria-labelledby="paper-detail-title">
      <button className="back-button" type="button" onClick={onBack}><Icon name="back" size={18} />Back to papers</button>
      <div className="paper-detail-heading">
        <p className="eyebrow">PUBLICATION RECORD</p>
        <h2 id="paper-detail-title">{paper.title || 'Untitled'}</h2>
        <div className="detail-authors"><span>Authors</span><p>{paper.authors?.join(', ') || 'Unknown authors'}</p></div>
      </div>
      <dl className="paper-metadata">
        <div className="metadata-card"><dt>Publication year</dt><dd>{paper.year || 'Not available'}</dd></div>
        <div className="metadata-card"><dt>Journal</dt><dd>{paper.journal || 'Unknown journal'}</dd></div>
        <div className="metadata-card"><dt>Citations</dt><dd>{paper.citations === null || paper.citations === undefined ? 'Not available' : new Intl.NumberFormat().format(paper.citations)}</dd></div>
        <div className="metadata-card"><dt>Access</dt><dd><span className={`access-status ${paper.isOpenAccess === true ? 'open' : paper.isOpenAccess === false ? 'closed' : 'unknown'}`}>{paper.isOpenAccess === true ? 'Open Access' : paper.isOpenAccess === false ? 'Restricted' : 'Not reported'}</span></dd></div>
        <div className="metadata-card doi-card"><dt>DOI</dt><dd>{doiUrl ? <a href={doiUrl} target="_blank" rel="noreferrer">{paper.doi}<Icon name="external" size={15} /></a> : 'Not available'}</dd></div>
      </dl>
      <div className="abstract-section">
        <h3>Abstract</h3>
        <p>{paper.abstract || 'No abstract is available for this paper.'}</p>
      </div>
      {paper.id && <a className="openalex-link" href={paper.id} target="_blank" rel="noreferrer">View publication on OpenAlex<Icon name="external" size={16} /></a>}
    </section>
  )
}

export default PaperDetails
