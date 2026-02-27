import type { QueryResult } from '../api'

interface Props {
  result: QueryResult | null
  error: string | null
  loading: boolean
  durationMs: number | null
}

export default function ResultsTable({ result, error, loading, durationMs }: Props) {
  if (loading) {
    return (
      <div style={centeredStyle}>
        <div style={spinnerStyle} />
        <span style={{ marginLeft: 12, color: '#64748b' }}>Running query…</span>
      </div>
    )
  }

  if (error) {
    return (
      <div style={errorBoxStyle}>
        <span style={{ fontWeight: 600, color: '#f87171' }}>Error</span>
        <pre style={{ marginTop: 8, whiteSpace: 'pre-wrap', color: '#fca5a5', fontSize: 13 }}>{error}</pre>
      </div>
    )
  }

  if (!result) {
    return (
      <div style={centeredStyle}>
        <span style={{ color: '#475569', fontSize: 14 }}>Run a query to see results</span>
      </div>
    )
  }

  const { columns, rows, row_count } = result

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={statusBarStyle}>
        <span>{row_count} row{row_count !== 1 ? 's' : ''} returned</span>
        {durationMs !== null && (
          <span style={{ color: '#64748b' }}>{durationMs} ms</span>
        )}
      </div>
      <div style={{ flex: 1, overflow: 'auto' }}>
        <table style={tableStyle}>
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col} style={thStyle}>{col}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, ri) => (
              <tr key={ri} style={{ background: ri % 2 === 0 ? '#0f1117' : '#151820' }}>
                {row.map((cell, ci) => (
                  <td key={ci} style={tdStyle}>
                    {cell === null ? <span style={{ color: '#475569', fontStyle: 'italic' }}>NULL</span> : String(cell)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

const centeredStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  height: '100%',
}

const errorBoxStyle: React.CSSProperties = {
  padding: '20px 24px',
  background: '#1a0a0a',
  borderLeft: '4px solid #ef4444',
  margin: 16,
  borderRadius: 6,
}

const statusBarStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  padding: '6px 16px',
  background: '#1e2330',
  borderBottom: '1px solid #2d3748',
  fontSize: 12,
  color: '#94a3b8',
}

const tableStyle: React.CSSProperties = {
  width: '100%',
  borderCollapse: 'collapse',
  fontSize: 13,
}

const thStyle: React.CSSProperties = {
  position: 'sticky',
  top: 0,
  background: '#1a2035',
  padding: '8px 16px',
  textAlign: 'left',
  fontWeight: 600,
  color: '#7dd3fc',
  borderBottom: '2px solid #2d3748',
  whiteSpace: 'nowrap',
}

const tdStyle: React.CSSProperties = {
  padding: '6px 16px',
  borderBottom: '1px solid #1e2330',
  color: '#e2e8f0',
  whiteSpace: 'nowrap',
  maxWidth: 400,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
}

const spinnerStyle: React.CSSProperties = {
  width: 20,
  height: 20,
  border: '3px solid #2d3748',
  borderTop: '3px solid #3b82f6',
  borderRadius: '50%',
  animation: 'spin 0.8s linear infinite',
}
