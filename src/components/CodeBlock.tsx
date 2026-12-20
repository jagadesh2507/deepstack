import { useState } from 'react'
import { Check, Copy } from 'lucide-react'

const KEYWORDS = new Set([
  'abstract', 'as', 'async', 'await', 'base', 'bool', 'break', 'case', 'catch', 'class', 'const', 'continue',
  'default', 'delegate', 'do', 'double', 'else', 'enum', 'event', 'explicit', 'extern', 'false', 'finally',
  'float', 'for', 'foreach', 'get', 'if', 'implicit', 'in', 'int', 'interface', 'internal', 'is', 'let',
  'lock', 'long', 'namespace', 'new', 'null', 'object', 'operator', 'out', 'override', 'params', 'private',
  'protected', 'public', 'readonly', 'record', 'ref', 'return', 'sealed', 'set', 'short', 'static', 'string',
  'struct', 'switch', 'this', 'throw', 'true', 'try', 'typeof', 'uint', 'using', 'var', 'virtual', 'void',
  'volatile', 'when', 'where', 'while', 'yield',
  'function', 'export', 'import', 'from', 'extends', 'implements', 'constructor', 'super', 'type', 'of',
  'instanceof', 'delete', 'with', 'debugger', 'declare', 'keyof', 'infer', 'satisfies', 'undefined', 'never',
  'unknown', 'any', 'number', 'boolean', 'symbol', 'bigint',
  'SELECT', 'FROM', 'WHERE', 'JOIN', 'LEFT', 'RIGHT', 'INNER', 'OUTER', 'ON', 'GROUP', 'BY', 'ORDER', 'HAVING',
  'LIMIT', 'OFFSET', 'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE', 'CREATE', 'TABLE', 'INDEX',
  'ALTER', 'DROP', 'AND', 'OR', 'NOT', 'NULL', 'IS', 'AS', 'DISTINCT', 'COUNT', 'SUM', 'AVG', 'CASE', 'WHEN',
  'THEN', 'ELSE', 'END', 'EXISTS', 'IN', 'BETWEEN', 'LIKE', 'PRIMARY', 'KEY', 'FOREIGN', 'REFERENCES',
  'UNIQUE', 'CONSTRAINT', 'DEFAULT', 'BEGIN', 'COMMIT', 'ROLLBACK', 'TRANSACTION', 'RETURNING', 'WITH',
  'EXPLAIN', 'ANALYZE', 'USING', 'CONFLICT', 'DO', 'NOTHING', 'ENGINE', 'CHARACTER', 'COLLATE',
  'FROM', 'WORKDIR', 'COPY', 'RUN', 'CMD', 'ENTRYPOINT', 'ENV', 'EXPOSE', 'USER', 'ARG', 'AS',
])

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function highlight(code: string): string {
  const escaped = escapeHtml(code)
  const pattern =
    /(\/\/[^\n]*|#[^\n]*|--[^\n]*|\/\*[\s\S]*?\*\/)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_]\w*\b)/g

  return escaped.replace(pattern, (match, comment, str, num, word) => {
    if (comment) return `<span class="tok-comment">${match}</span>`
    if (str) return `<span class="tok-string">${match}</span>`
    if (num) return `<span class="tok-number">${match}</span>`
    if (word && KEYWORDS.has(word)) return `<span class="tok-keyword">${match}</span>`
    return match
  })
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // fall through to the legacy path
  }

  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(textarea)
    return ok
  } catch {
    return false
  }
}

export function CodeBlock({
  code,
  language,
  label,
  output,
}: {
  code: string
  language: string
  label?: string
  output?: string
}) {
  const [copied, setCopied] = useState(false)
  const lines = code.replace(/\n$/, '').split('\n')

  const handleCopy = async () => {
    const ok = await copyText(code)
    if (ok) {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    }
  }

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-[var(--code-bg)]">
      <div className="flex items-center justify-between border-b border-[var(--code-line)] px-3.5 py-2">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-faint">
            {label ?? language}
          </span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11.5px] font-medium text-muted transition-colors hover:bg-raised hover:text-ink"
          aria-label={copied ? 'Code copied' : 'Copy code'}
        >
          {copied ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>

      <div className="overflow-x-auto">
        <div className="flex min-w-full font-mono text-[12.5px] leading-[1.75]">
          <div
            aria-hidden
            className="sticky left-0 z-10 select-none border-r border-[var(--code-line)] bg-[var(--code-bg)] px-3 py-4 text-right text-[11px] text-faint/60"
          >
            {lines.map((_, index) => (
              <div key={index}>{index + 1}</div>
            ))}
          </div>
          <pre className="min-w-0 flex-1 px-4 py-4">
            <code dangerouslySetInnerHTML={{ __html: highlight(code.replace(/\n$/, '')) }} />
          </pre>
        </div>
      </div>

      {output && (
        <div className="border-t border-[var(--code-line)] px-4 py-3">
          <div className="mb-1 font-mono text-[10px] uppercase tracking-[0.14em] text-faint">Expected output</div>
          <pre className="whitespace-pre-wrap font-mono text-[12px] leading-relaxed text-muted">{output}</pre>
        </div>
      )}
    </div>
  )
}
