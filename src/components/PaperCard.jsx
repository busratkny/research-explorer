import Icon from './Icon'

function PaperCard({ paper, isFavorite, onToggleFavorite, onSelect }) {
  return (
    <article className={`paper-row${isFavorite ? ' is-favorite' : ''}`}>
      <div className="paper-icon"><Icon name="document" size={21} /></div>
      <div className="paper-info">
        <button className="paper-title" type="button" onClick={() => onSelect(paper)}>
          {paper.title || 'Untitled'}
        </button>
        <p className="paper-authors">{paper.authors?.slice(0, 3).join(', ') || 'Unknown authors'}</p>
      </div>
      <div className="paper-meta-row">
        <span className="paper-type">{(paper.type || 'Unknown type').replaceAll('-', ' ')}</span>
        <span className="paper-year"><span>Year</span>{paper.year || 'N/A'}</span>
        <span className="citation-count"><Icon name="citation" size={16} />{Number.isFinite(paper.citations) ? new Intl.NumberFormat().format(paper.citations) : 'N/A'} <span>citations</span></span>
        {paper.isOpenAccess === true && <span className="paper-access-badge">Open Access</span>}
      </div>
      <button
        className={`favorite-button${isFavorite ? ' active' : ''}`}
        type="button"
        onClick={() => onToggleFavorite(paper)}
        aria-label={`${isFavorite ? 'Remove' : 'Add'} ${paper.title || 'paper'} ${isFavorite ? 'from' : 'to'} favorites`}
        aria-pressed={isFavorite}
      >
        <Icon name="star" size={20} filled={isFavorite} />
      </button>
    </article>
  )
}

export default PaperCard
