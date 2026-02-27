interface HistoryEntry {
  sql: string
  timestamp: Date
  success: boolean
}

interface Props {
  history: HistoryEntry[]
  tables: string[]
  onSelectHistory: (sql: string) => void
  onRefreshTables: () => void
}

export default function Sidebar({ history, tables, onSelectHistory, onRefreshTables }: Props) {
  return (
    <div style={containerStyle}>
      {/* Tables */}
      <section style={sectionStyle}>
        <div style={sectionHeaderStyle}>
          <span>Tables</span>
          <button onClick={onRefreshTables} style={iconBtnStyle} title="Refresh">↻</button>
        </div>
        {tables.length === 0 ? (
          <div style={emptyStyle}>No tables found</div>
        ) : (
          <ul style={listStyle}>
            {tables.map((t) => (
              <li key={t} style={tableItemStyle}
                onClick={() => onSelectHistory(`SELECT * FROM ${t} LIMIT 100;`)}>
                <span style={{ marginRight: 6 }}>▤</span>{t}
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Query History */}
      <section style={{ ...sectionStyle, flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <div style={sectionHeaderStyle}>
          <span>History</span>
        </div>
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {history.length === 0 ? (
            <div style={emptyStyle}>No queries yet</div>
          ) : (
            [...history].reverse().map((entry, i) => (
              <div
                key={i}
                style={historyItemStyle}
                onClick={() => onSelectHistory(entry.sql)}
                title={entry.sql}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
                  <span style={{ color: entry.success ? '#4ade80' : '#f87171', fontSize: 10 }}>
                    {entry.success ? '✓' : '✗'}
                  </span>
                  <span style={{ color: '#475569', fontSize: 10 }}>
                    {entry.timestamp.toLocaleTimeString()}
                  </span>
                </div>
                <div style={historyCodeStyle}>{entry.sql}</div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  )
}

const containerStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  height: '100%',
  background: '#0d1117',
  borderRight: '1px solid #1e2330',
  overflow: 'hidden',
}

const sectionStyle: React.CSSProperties = {
  borderBottom: '1px solid #1e2330',
}

const sectionHeaderStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: '8px 12px',
  fontSize: 11,
  fontWeight: 700,
  letterSpacing: 1,
  textTransform: 'uppercase',
  color: '#64748b',
  background: '#0a0d14',
}

const iconBtnStyle: React.CSSProperties = {
  background: 'none',
  border: 'none',
  color: '#64748b',
  cursor: 'pointer',
  fontSize: 16,
  lineHeight: 1,
}

const listStyle: React.CSSProperties = {
  listStyle: 'none',
  padding: '4px 0',
}

const tableItemStyle: React.CSSProperties = {
  padding: '5px 12px',
  fontSize: 13,
  color: '#94a3b8',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  transition: 'background 0.15s',
}

const emptyStyle: React.CSSProperties = {
  padding: '10px 12px',
  fontSize: 12,
  color: '#334155',
  fontStyle: 'italic',
}

const historyItemStyle: React.CSSProperties = {
  padding: '8px 12px',
  borderBottom: '1px solid #0f1117',
  cursor: 'pointer',
}

const historyCodeStyle: React.CSSProperties = {
  fontSize: 12,
  fontFamily: 'monospace',
  color: '#94a3b8',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
}
