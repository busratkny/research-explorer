const CHART_COLORS = ['#1768d5', '#07947c', '#76a9ed', '#36b59a', '#7b70d6', '#e5a347', '#d06e78']

function number(value) {
  return new Intl.NumberFormat().format(value)
}

export function BarChart({ items, horizontal = false, label = 'Count', showPercent = false }) {
  if (!items.length) return <p className="analytics-empty">No data is available for this selection.</p>
  if (horizontal) {
    const max = Math.max(...items.map((item) => item.value), 1)
    const total = items.reduce((sum, item) => sum + item.value, 0)
    return (
      <ul className="analysis-bars">
        {items.map((item, index) => (
          <li key={item.label}>
            <div className="analysis-bar-label"><span title={item.label}>{item.label}</span><strong>{number(item.value)}{showPercent && <small>{total ? ` · ${(item.value / total * 100).toFixed(1)}%` : ''}</small>}</strong></div>
            <div className="analysis-bar-track" role="img" aria-label={`${item.label}: ${number(item.value)} ${label.toLowerCase()}${showPercent && total ? `, ${(item.value / total * 100).toFixed(1)} percent` : ''}`}>
              <span style={{ width: `${(item.value / max) * 100}%`, backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }} />
            </div>
          </li>
        ))}
      </ul>
    )
  }

  const width = 760
  const height = 300
  const margin = { top: 20, right: 18, bottom: 57, left: 58 }
  const innerWidth = width - margin.left - margin.right
  const innerHeight = height - margin.top - margin.bottom
  const max = Math.max(...items.map((item) => item.value), 1)
  const step = innerWidth / items.length
  const barWidth = Math.max(3, step * 0.64)
  const tickEvery = Math.max(1, Math.ceil(items.length / 10))

  return (
    <div className="analysis-chart-scroll">
      <svg className="analysis-year-chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`${label} by year`}>
        {[0, 1, 2, 3, 4].map((tick) => {
          const y = margin.top + innerHeight - innerHeight * tick / 4
          const value = Math.round(max * tick / 4)
          return <g key={tick}><line x1={margin.left} x2={width - margin.right} y1={y} y2={y} className="year-chart-gridline" /><text x={margin.left - 9} y={y + 4} textAnchor="end" className="year-chart-tick">{number(value)}</text></g>
        })}
        {items.map((item, index) => {
          const barHeight = item.value / max * innerHeight
          const x = margin.left + index * step + (step - barWidth) / 2
          const y = margin.top + innerHeight - barHeight
          const showLabel = index === 0 || index % tickEvery === 0 || index === items.length - 1
          return (
            <g key={item.label}>
              <rect x={x} y={y} width={barWidth} height={Math.max(1, barHeight)} rx="3" className="year-chart-bar" tabIndex="0" aria-label={`${item.label}: ${number(item.value)} ${label.toLowerCase()}`}>
                <title>{`${item.label}: ${number(item.value)} ${label.toLowerCase()}`}</title>
              </rect>
              {showLabel && <text x={x + barWidth / 2} y={height - 23} textAnchor="middle" className="year-chart-label">{item.label}</text>}
            </g>
          )
        })}
        <text x={margin.left + innerWidth / 2} y={height - 4} textAnchor="middle" className="analysis-axis-title">Publication year</text>
        <text x="15" y={margin.top + innerHeight / 2} textAnchor="middle" className="analysis-axis-title" transform={`rotate(-90 15 ${margin.top + innerHeight / 2})`}>{label}</text>
      </svg>
    </div>
  )
}

export function AreaChart({ items, label = 'Citations' }) {
  if (!items.length) return <p className="analytics-empty">No citation data with publication years is available.</p>
  const width = 760
  const height = 300
  const margin = { top: 20, right: 22, bottom: 57, left: 58 }
  const plotWidth = width - margin.left - margin.right
  const plotHeight = height - margin.top - margin.bottom
  const max = Math.max(...items.map((item) => item.value), 1)
  const positiveValues = items.map((item) => item.value).filter((value) => value > 0).sort((a, b) => a - b)
  const medianValue = positiveValues.length ? positiveValues[Math.floor(positiveValues.length / 2)] : 0
  const points = items.map((item, index) => ({
    ...item,
    x: items.length === 1 ? margin.left + plotWidth / 2 : margin.left + index * plotWidth / (items.length - 1),
    y: margin.top + plotHeight - item.value / max * plotHeight,
    outlier: medianValue > 0 && item.value >= medianValue * 3,
  }))
  const tickEvery = Math.max(1, Math.ceil(items.length / 10))
  const baseline = margin.top + plotHeight
  const areaPath = `M ${points[0].x} ${baseline} ${points.map((point) => `L ${point.x} ${point.y}`).join(' ')} L ${points[points.length - 1].x} ${baseline} Z`
  const outliers = points.filter((point) => point.outlier)

  return (
    <div className="analysis-chart-scroll">
      <svg className="analysis-year-chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`${label} by publication year`}>
        <defs><linearGradient id="citation-area-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#07947c" stopOpacity="0.38" /><stop offset="100%" stopColor="#07947c" stopOpacity="0.04" /></linearGradient></defs>
        {[0, 1, 2, 3, 4].map((tick) => {
          const y = margin.top + plotHeight - plotHeight * tick / 4
          return <g key={tick}><line x1={margin.left} x2={width - margin.right} y1={y} y2={y} className="year-chart-gridline" /><text x={margin.left - 9} y={y + 4} textAnchor="end" className="year-chart-tick">{number(Math.round(max * tick / 4))}</text></g>
        })}
        <path d={areaPath} className="analysis-area" />
        <polyline points={points.map((point) => `${point.x},${point.y}`).join(' ')} className="analysis-line" />
        {points.map((point, index) => <g key={point.label}><circle cx={point.x} cy={point.y} r={point.outlier ? 6 : 4} className={`analysis-line-point${point.outlier ? ' is-outlier' : ''}`} tabIndex="0" aria-label={`${point.label}: ${number(point.value)} citations${point.outlier ? ', unusually large value' : ''}`}><title>{`${point.label}: ${number(point.value)} citations${point.outlier ? ' — unusually large relative to other years' : ''}`}</title></circle>{(index === 0 || index % tickEvery === 0 || index === items.length - 1) && <text x={point.x} y={height - 23} textAnchor="middle" className="year-chart-label">{point.label}</text>}</g>)}
        {outliers.map((point) => <text key={`outlier-label-${point.label}`} x={point.x} y={Math.max(margin.top + 11, point.y - 10)} textAnchor="middle" className="area-outlier-label">{number(point.value)}</text>)}
        <text x={margin.left + plotWidth / 2} y={height - 4} textAnchor="middle" className="analysis-axis-title">Publication year</text>
        <text x="15" y={margin.top + plotHeight / 2} textAnchor="middle" className="analysis-axis-title" transform={`rotate(-90 15 ${margin.top + plotHeight / 2})`}>{label}</text>
      </svg>
      {outliers.length > 0 && <p className="chart-footnote">Highlighted values are at least three times the median positive year total. Hover or focus a point for its exact value.</p>}
    </div>
  )
}

export function StackedBarChart({ items, label }) {
  const total = items.reduce((sum, item) => sum + item.value, 0)
  if (!total) return <p className="analytics-empty">No Open Access status data is available.</p>
  return (
    <div className="stacked-chart">
      <div className="stacked-track" role="img" aria-label={`${label}: ${items.map((item) => `${item.label} ${number(item.value)} (${(item.value / total * 100).toFixed(1)}%)`).join(', ')}`}>
        {items.map((item, index) => item.value > 0 && <span key={item.label} className="stacked-segment" style={{ width: `${item.value / total * 100}%`, backgroundColor: CHART_COLORS[index] }} title={`${item.label}: ${number(item.value)} (${(item.value / total * 100).toFixed(1)}%)`} />)}
      </div>
      <ul className="stacked-legend">{items.map((item, index) => <li key={item.label}><span className="legend-swatch" style={{ backgroundColor: CHART_COLORS[index] }} /><span>{item.label}</span><strong>{number(item.value)} <small>{(item.value / total * 100).toFixed(1)}%</small></strong></li>)}</ul>
    </div>
  )
}

export function DonutChart({ items, label }) {
  const total = items.reduce((sum, item) => sum + item.value, 0)
  if (!total) return <p className="analytics-empty">No Open Access status data is available.</p>
  const radius = 39
  const circumference = 2 * Math.PI * radius
  const segments = items.map((item, index) => ({
    item,
    index,
    length: item.value / total * circumference,
    offset: items.slice(0, index).reduce((sum, previous) => sum + previous.value / total * circumference, 0),
  }))

  return (
    <div className="analysis-donut-layout">
      <svg className="analysis-donut" viewBox="0 0 100 100" role="img" aria-label={`${label}: ${number(total)} retrieved papers`}>
        <circle cx="50" cy="50" r={radius} className="donut-track" />
        {segments.map(({ item, index, length, offset }) => <circle key={item.label} cx="50" cy="50" r={radius} fill="none" stroke={CHART_COLORS[index]} strokeWidth="13" strokeDasharray={`${length} ${circumference - length}`} strokeDashoffset={-offset} transform="rotate(-90 50 50)"><title>{`${item.label}: ${number(item.value)} papers, ${(item.value / total * 100).toFixed(1)}%`}</title></circle>)}
        <text x="50" y="48" className="donut-total">{number(total)}</text>
        <text x="50" y="60" className="donut-caption">retrieved</text>
      </svg>
      <ul className="donut-legend" aria-label={`${label} legend`}>
        {items.map((item, index) => <li key={item.label}><span className="legend-swatch" style={{ backgroundColor: CHART_COLORS[index] }} /><span>{item.label}</span><strong>{number(item.value)} <small>{(item.value / total * 100).toFixed(1)}%</small></strong></li>)}
      </ul>
    </div>
  )
}

export function HistogramChart({ items, label = 'Papers' }) {
  if (!items.length) return <p className="analytics-empty">No reported citation counts are available for this selection.</p>
  const width = 720
  const height = 280
  const margin = { top: 20, right: 18, bottom: 57, left: 48 }
  const plotWidth = width - margin.left - margin.right
  const plotHeight = height - margin.top - margin.bottom
  const max = Math.max(...items.map((item) => item.value), 1)
  const step = plotWidth / items.length
  return (
    <div className="analysis-chart-scroll">
      <svg className="citation-histogram" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Citation count distribution histogram">
        {[0, 1, 2, 3, 4].map((tick) => { const y = margin.top + plotHeight - plotHeight * tick / 4; return <g key={tick}><line x1={margin.left} x2={width - margin.right} y1={y} y2={y} className="year-chart-gridline" /><text x={margin.left - 8} y={y + 4} textAnchor="end" className="year-chart-tick">{number(Math.round(max * tick / 4))}</text></g> })}
        {items.map((item, index) => {
          const barHeight = item.value / max * plotHeight
          const x = margin.left + index * step + 2
          const barWidth = Math.max(1, step - 4)
          const y = margin.top + plotHeight - barHeight
          return <g key={item.label}><rect x={x} y={y} width={barWidth} height={Math.max(1, barHeight)} rx="3" className="histogram-bar" tabIndex="0" aria-label={`${item.label} citations: ${number(item.value)} papers`}><title>{`${item.label} citations: ${number(item.value)} papers`}</title></rect><text x={x + barWidth / 2} y={height - 23} textAnchor="middle" className="histogram-label">{item.label}</text></g>
        })}
        <text x={margin.left + plotWidth / 2} y={height - 4} textAnchor="middle" className="analysis-axis-title">Citation interval</text>
        <text x="13" y={margin.top + plotHeight / 2} textAnchor="middle" className="analysis-axis-title" transform={`rotate(-90 13 ${margin.top + plotHeight / 2})`}>{label}</text>
      </svg>
    </div>
  )
}

export function TopicCards({ items }) {
  if (!items.length) return <p className="analytics-empty">No topic data is available for this selection.</p>
  const max = Math.max(...items.map((item) => item.value), 1)
  return (
    <div className="topic-cards-grid">
      {items.map((item, index) => <article className="topic-card" key={item.label}>
        <div className="topic-card-heading"><span className={`topic-card-index tone-${index % 4}`}>{String(index + 1).padStart(2, '0')}</span><strong>{number(item.value)} <span>papers</span></strong></div>
        <h4>{item.label}</h4>
        <div className="topic-frequency-track" role="img" aria-label={`${item.label}: ${number(item.value)} papers, ${Math.round(item.value / max * 100)} percent of the most frequent topic`}><span style={{ width: `${item.value / max * 100}%` }} /></div>
      </article>)}
    </div>
  )
}
