const BASE = '/api'

export interface QueryResult {
  columns: string[]
  rows: (string | number | boolean | null)[][]
  row_count: number
}

export interface UploadResult {
  message: string
}

export async function runQuery(sql: string): Promise<QueryResult> {
  const res = await fetch(`${BASE}/query`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sql }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }))
    throw new Error(err.detail ?? 'Query failed')
  }
  return res.json()
}

export async function uploadTable(name: string, records: Record<string, unknown>[]): Promise<UploadResult> {
  const res = await fetch(`${BASE}/table/upload`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, records }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }))
    throw new Error(err.detail ?? 'Upload failed')
  }
  return res.json()
}

export async function listTables(): Promise<string[]> {
  const res = await fetch(`${BASE}/tables`)
  if (!res.ok) return []
  const data = await res.json()
  return data.tables ?? []
}

export async function connectToDirectory(directory: string): Promise<string> {
  const res = await fetch(`${BASE}/connect`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ directory }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.detail ?? 'Connect failed')
  return data.message
}
