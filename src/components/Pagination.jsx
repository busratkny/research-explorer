function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null

  let start = Math.max(1, page - 2)
  let end = Math.min(totalPages, start + 4)
  start = Math.max(1, end - 4)
  const pages = Array.from({ length: end - start + 1 }, (_, index) => start + index)

  return (
    <nav className="pagination" aria-label="Search result pages">
      <button type="button" className="pagination-arrow" onClick={() => onPageChange(page - 1)} disabled={page === 1} aria-label="Previous page">
        Previous
      </button>
      {start > 1 && <><button type="button" className="page-number" onClick={() => onPageChange(1)}>1</button>{start > 2 && <span className="page-ellipsis" aria-hidden="true">…</span>}</>}
      {pages.map((pageNumber) => (
        <button
          type="button"
          className={`page-number${pageNumber === page ? ' current' : ''}`}
          key={pageNumber}
          onClick={() => onPageChange(pageNumber)}
          aria-current={pageNumber === page ? 'page' : undefined}
          aria-label={`Page ${pageNumber}`}
        >
          {pageNumber}
        </button>
      ))}
      {end < totalPages && <>{end < totalPages - 1 && <span className="page-ellipsis" aria-hidden="true">…</span>}<button type="button" className="page-number" onClick={() => onPageChange(totalPages)}>{totalPages}</button></>}
      <button type="button" className="pagination-arrow" onClick={() => onPageChange(page + 1)} disabled={page === totalPages} aria-label="Next page">
        Next
      </button>
    </nav>
  )
}

export default Pagination
