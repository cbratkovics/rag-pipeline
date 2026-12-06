'use client'

import { useState } from 'react'
import { querySources } from '@/lib/query-sources.mjs'
import type { QueryResponse } from '@/types'

export function SourceCitations({ result }: { result: QueryResponse }) {
  const sources = querySources(result)
  const [copied, setCopied] = useState<string | null>(null)
  const [copyError, setCopyError] = useState(false)

  const copy = async (id: string, text: string) => {
    setCopyError(false)
    try {
      await navigator.clipboard.writeText(text)
      setCopied(id)
    } catch {
      setCopyError(true)
    }
  }

  return (
    <section className="space-y-3 rounded-xl border bg-white p-5">
      <h3 className="text-lg font-semibold">Retrieved sources</h3>
      {sources.length === 0 && <p>No source documents were returned.</p>}
      {sources.map(({id, title, text, score}) => (
        <details key={id} className="rounded border p-3">
          <summary className="cursor-pointer font-medium">{title}</summary>
          <p className="mt-2 whitespace-pre-line text-sm">{text || 'No excerpt was returned.'}</p>
          {typeof score === 'number' && <p className="mt-2 text-xs">Retrieval score · {score.toFixed(4)}</p>}
          {text && <button type="button" onClick={() => copy(id, text)} className="mt-2 text-sm underline">
            {copied === id ? 'Copied' : 'Copy excerpt'}
          </button>}
        </details>
      ))}
      {copyError && <p role="status">Copy unavailable. Select the excerpt to copy it manually.</p>}
    </section>
  )
}
