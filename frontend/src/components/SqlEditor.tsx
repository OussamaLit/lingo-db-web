import { useRef } from 'react'
import MonacoEditor, { OnMount } from '@monaco-editor/react'
import type { editor } from 'monaco-editor'

interface Props {
  value: string
  onChange: (v: string) => void
  onExecute: () => void
}

export default function SqlEditor({ value, onChange, onExecute }: Props) {
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null)

  const handleMount: OnMount = (ed, monaco) => {
    editorRef.current = ed

    // Ctrl+Enter / Cmd+Enter → run query
    ed.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, onExecute)

    // Basic SQL keyword completions
    monaco.languages.registerCompletionItemProvider('sql', {
      provideCompletionItems: (_, position) => {
        const keywords = [
          'SELECT', 'FROM', 'WHERE', 'GROUP BY', 'ORDER BY', 'HAVING',
          'JOIN', 'LEFT JOIN', 'INNER JOIN', 'ON', 'AS', 'DISTINCT',
          'COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'LIMIT', 'OFFSET',
          'INSERT INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE FROM',
          'CREATE TABLE', 'DROP TABLE', 'WITH', 'UNION', 'INTERSECT',
        ]
        const range = {
          startLineNumber: position.lineNumber,
          endLineNumber: position.lineNumber,
          startColumn: position.column,
          endColumn: position.column,
        }
        return {
          suggestions: keywords.map((k) => ({
            label: k,
            kind: monaco.languages.CompletionItemKind.Keyword,
            insertText: k,
            range,
          })),
        }
      },
    })
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={toolbarStyle}>
        <span style={{ fontWeight: 600, letterSpacing: 1 }}>SQL Editor</span>
        <span style={{ fontSize: 12, color: '#64748b' }}>Ctrl+Enter to run</span>
      </div>
      <div style={{ flex: 1 }}>
        <MonacoEditor
          height="100%"
          language="sql"
          theme="vs-dark"
          value={value}
          onChange={(v) => onChange(v ?? '')}
          onMount={handleMount}
          options={{
            fontSize: 14,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            wordWrap: 'on',
            lineNumbers: 'on',
            renderLineHighlight: 'all',
            padding: { top: 12, bottom: 12 },
            suggestOnTriggerCharacters: true,
          }}
        />
      </div>
    </div>
  )
}

const toolbarStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '8px 16px',
  background: '#1e2330',
  borderBottom: '1px solid #2d3748',
  fontSize: 13,
  color: '#94a3b8',
}
