import { useState, useEffect, useCallback } from 'react'
import SqlEditor from './components/SqlEditor'
import ResultsTable from './components/ResultsTable'
import Sidebar from './components/Sidebar'
import { runQuery, listTables } from './api'
import type { QueryResult } from './api'

interface HistoryEntry {
  sql: string
  timestamp: Date
  success: boolean
}

const DEFAULT_SQL = `-- Welcome to LingoDB Web Interface
-- Press Ctrl+Enter or click Run to execute

SELECT 'Hello from LingoDB!' AS greeting;`

export default function App() {
  const [sql, setSql] = useState(DEFAULT_SQL)
  const [result, setResult] = useState<QueryResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [durationMs, setDurationMs] = useState<number | null>(null)
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [tables, setTables] = useState<string[]>([])
  const [paneHeight, setPaneHeight] = useState(55) // percent for editor pane

  const fetchTables = useCallback(async () => {
    const t = await listTables()
    setTables(t)
  }, [])

  useEffect(() => { fetchTables() }, [fetchTables])

  const handleExecute = useCallback(async () => {
    const trimmed = sql.trim()
    if (!trimmed) return
    setLoading(true)
    setError(null)
    const start = Date.now()
    try {
      const res = await runQuery(trimmed)
      setResult(res)
      setDurationMs(Date.now() - start)
      setHistory((h) => [...h, { sql: trimmed, timestamp: new Date(), success: true }])
      fetchTables()
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e)
      setError(msg)
      setResult(null)
      setDurationMs(null)
      setHistory((h) => [...h, { sql: trimmed, timestamp: new Date(), success: false }])
    } finally {
      setLoading(false)
    }
  }, [sql, fetchTables])

  return (
    <div style={rootStyle}>
      {/* ── Top bar ── */}
      <header style={headerStyle}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={logoStyle}>LingoDB</span>
          <span style={{ color: '#334155', fontSize: 12 }}>Web Interface</span>
        </div>
        <button style={runBtnStyle} onClick={handleExecute} disabled={loading}>
          {loading ? 'Running…' : '▶ Run Query'}
        </button>
      </header>

      <div style={bodyStyle}>
        {/* ── Sidebar ── */}
        <aside style={sidebarStyle}>
          <Sidebar
            history={history}
            tables={tables}
            onSelectHistory={setSql}
            onRefreshTables={fetchTables}
          />
        </aside>

        {/* ── Main area ── */}
        <main style={mainStyle}>
          {/* Editor pane */}
          <div style={{ height: `${paneHeight}%`, minHeight: 120, position: 'relative' }}>
            <SqlEditor value={sql} onChange={setSql} onExecute={handleExecute} />
          </div>

          {/* Drag handle */}
          <DragHandle paneHeight={paneHeight} onResize={setPaneHeight} />

          {/* Results pane */}
          <div style={{ height: `${100 - paneHeight}%`, minHeight: 80, overflow: 'hidden' }}>
            <ResultsTable result={result} error={error} loading={loading} durationMs={durationMs} />
          </div>
        </main>
      </div>

      {/* Spinner keyframe (injected once) */}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}

// Simple drag handle to resize editor / results split
function DragHandle({ paneHeight, onResize }: { paneHeight: number; onResize: (h: number) => void }) {
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault()
    const startY = e.clientY
    const startH = paneHeight
    const parent = (e.currentTarget as HTMLElement).parentElement!
    const totalH = parent.clientHeight

    const onMove = (me: MouseEvent) => {
      const delta = me.clientY - startY
      const newH = Math.min(85, Math.max(15, startH + (delta / totalH) * 100))
      onResize(newH)
    }
    const onUp = () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }

  return (
    <div style={dragStyle} onMouseDown={handleMouseDown}>
      <div style={dragGripStyle} />
    </div>
  )
}

// ── Styles ────────────────────────────────────────────────────────────────────

const rootStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  height: '100vh',
  overflow: 'hidden',
}

const headerStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '0 20px',
  height: 48,
  background: '#0a0d14',
  borderBottom: '1px solid #1e2330',
  flexShrink: 0,
}

const logoStyle: React.CSSProperties = {
  fontWeight: 700,
  fontSize: 17,
  color: '#7dd3fc',
  letterSpacing: 0.5,
}

const runBtnStyle: React.CSSProperties = {
  background: '#1d4ed8',
  color: '#fff',
  border: 'none',
  borderRadius: 6,
  padding: '7px 18px',
  fontWeight: 600,
  fontSize: 13,
  cursor: 'pointer',
  opacity: 1,
}

const bodyStyle: React.CSSProperties = {
  display: 'flex',
  flex: 1,
  overflow: 'hidden',
}

const sidebarStyle: React.CSSProperties = {
  width: 220,
  flexShrink: 0,
  overflow: 'hidden',
}

const mainStyle: React.CSSProperties = {
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
}

const dragStyle: React.CSSProperties = {
  height: 8,
  background: '#0a0d14',
  borderTop: '1px solid #1e2330',
  borderBottom: '1px solid #1e2330',
  cursor: 'row-resize',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
}

const dragGripStyle: React.CSSProperties = {
  width: 36,
  height: 3,
  borderRadius: 2,
  background: '#2d3748',
}
