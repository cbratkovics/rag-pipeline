/**
 * Return the excerpts and scores supplied by the API. Older responses used contexts.
 * @param {import('../types').QueryResponse} result
 */
export function querySources(result) {
  if (!Array.isArray(result.sources)) {
    return (result.contexts ?? []).map((text, i) => ({
      id: String(i), title: `Source ${i + 1}`, text, score: undefined,
    }))
  }
  return result.sources.map((s, i) => ({
    id: s.document?.id || s.id || String(i),
    title: s.document?.title || s.title || `Source ${i + 1}`,
    text: s.document?.content || s.content || s.snippet || '',
    score: s.score ?? s.relevance_score,
  }))
}
