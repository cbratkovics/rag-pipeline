'use client'

import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { AlertCircle } from 'lucide-react'
import { RefreshCw } from 'lucide-react'
import { QueryInterface } from '@/components/QueryInterface'
import { ResultsDisplay } from '@/components/ResultsDisplay'
import { ROIInline } from '@/components/metrics/ROIInline'
import { ABDeck } from '@/components/ab/ABDeck'
import { SourceCitations } from '@/components/SourceCitations'
import { SystemStatus } from '@/components/SystemStatus'
import { QueryHistory } from '@/components/QueryHistory'
import { Button } from '@/components/ui/button'
import { MetricsProvider, useMetrics } from '@/contexts/MetricsContext'
import { API_BASE_URL, queryRAG, RAGAPIError } from '@/lib/api'
import type { QueryParams, ABVariant, QueryResponse } from '@/types'
import Hero from '@/components/Hero'
import { ComparisonPanel } from '@/components/ComparisonPanel'
import { PerformanceGraphs } from '@/components/PerformanceGraphs'
import { GuidedDemo } from '@/components/GuidedDemo'
import { ProjectHighlights } from '@/components/ProjectHighlights'

function HomeContent() {

  const [currentResult, setCurrentResult] = useState<QueryResponse | null>(null)
  const [currentVariant, setCurrentVariant] = useState<ABVariant>('baseline')
  const [error, setError] = useState<string | null>(null)
  const metrics = useMetrics()

  // React Query mutation for API calls
  const mutation = useMutation({
    mutationFn: async ({
      question,
      params,
      variant,
    }: {
      question: string
      params: QueryParams
      variant: ABVariant
    }) => {
      setError(null)
      return await queryRAG({
        query: question, // Use "query" field instead of "question"
        max_results: params.k,
        temperature: params.temperature,
        max_tokens: params.max_tokens,
        experiment_variant: variant === 'auto' ? null : variant,
      })
    },
    onSuccess: (data, variables) => {
      setCurrentResult(data)
      // Record in metrics context
      metrics.addQuery(data, variables.question)
    },
    onError: (error: Error) => {
      metrics.recordError()
      if (error instanceof RAGAPIError) {
        setError(`${error.message} (${error.status || 'Unknown'})`)
      } else {
        setError(error.message || 'An unexpected error occurred')
      }
    },
  })

  const handleQuery = (question: string, params: QueryParams, variant: ABVariant) => {
    setCurrentVariant(variant)
    mutation.mutate({ question, params, variant })
  }

  const handleRerunQuery = (question: string) => {
    handleQuery(question, {
      k: 4,
      top_k_bm25: 8,
      top_k_vec: 8,
      rrf_k: 60
    }, currentVariant)
  }

  const handleRetry = () => {
    setError(null)
    mutation.reset()
  }

  return (
    <div className="min-h-screen bg-[#f8f9f7]">
      <Hero />
      <ProjectHighlights />

      <section className="border-b border-slate-200 bg-white" aria-label="Backend availability">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4 text-sm">
          {API_BASE_URL ? <>
            <span>Backend health is checked every 30 seconds.</span>
            <SystemStatus />
          </> : <span>Project walkthrough · No hosted API is configured.</span>}
        </div>
      </section>

      {/* Main Content */}
      <main id="workbench" className="container mx-auto space-y-8 px-4 py-14">

        <div className="max-w-2xl">
          <p className="section-kicker">{API_BASE_URL ? 'LIVE WORKBENCH' : 'PROJECT WALKTHROUGH'}</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-slate-950">Follow an answer from query to evidence.</h2>
          <p className="mt-3 text-slate-600">{API_BASE_URL ? 'Run a sample question to inspect retrieved sources and response measurements.' : 'Explore the retrieval design and example dashboards. To run a query against your own documents, start the API and workbench locally.'}</p>
        </div>

        {/* Two-Column Layout: Search + Metrics */}
        {API_BASE_URL ? <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Search (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <QueryInterface onSubmit={handleQuery} isLoading={mutation.isPending} />

            {/* Error Display */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-6 flex items-start gap-4">
                <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1 space-y-2">
                  <p className="font-semibold text-red-900">Error</p>
                  <p className="text-sm text-red-700">{error}</p>
                  <div className="flex items-center gap-2 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleRetry}
                      className="gap-2"
                    >
                      <RefreshCw className="h-3 w-3" />
                      Try Again
                    </Button>
                    <p className="text-xs text-red-600">
                      Make sure the backend is running at{' '}
                      <code className="px-1 py-0.5 bg-red-100 rounded">
                        {API_BASE_URL}
                      </code>
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Results */}
            {currentResult && (
              <div className="space-y-6">
                <ResultsDisplay result={currentResult} />
                <SourceCitations result={currentResult} />
              </div>
            )}

            {/* Empty State */}
            {!currentResult && !mutation.isPending && !error && (
              <div className="text-center py-16 space-y-4">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto">
                  <span className="text-3xl">🔍</span>
                </div>
                <h3 className="text-xl font-semibold text-gray-900">
                  No query result yet
                </h3>
                <p className="text-gray-600 max-w-md mx-auto">
                  When the backend is available, enter a question to inspect its answer and sources.
                </p>
              </div>
            )}
          </div>

          {/* Right Column: Live Metrics (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="lg:sticky lg:top-6 space-y-6">
              <section className="space-y-3 rounded-xl border bg-white p-5" aria-label="Latest query measurements">
                <h3 className="text-lg font-semibold">Latest query measurements</h3>
                {currentResult ? <>
                  <p>Processing time · {typeof currentResult.processing_time_ms === 'number' ? Math.round(currentResult.processing_time_ms) + ' ms' : 'Unavailable'}</p>
                  <p>Reported token count · {currentResult.token_count ?? 'Unavailable'}</p>
                  {Object.entries(currentResult.evaluation_metrics ?? {}).filter(([, value]) => typeof value === 'number').map(([name, value]) => (
                    <p key={name}>{name.replaceAll('_', ' ')} · {Number(value).toFixed(2)}</p>
                  ))}
                  {!Object.keys(currentResult.evaluation_metrics ?? {}).length && <p>No evaluation scores were returned.</p>}
                </> : <p>Measurements appear after a successful response.</p>}
              </section>
              <ROIInline />
            </div>
          </div>
        </section> : <p><a className="font-semibold underline" href="https://github.com/cbratkovics/rag-pipeline/blob/main/QUICK_START.md">Run the workbench locally</a></p>}

        {/* Query History */}
        {currentResult && (
          <section>
            <QueryHistory onRerun={handleRerunQuery} />
          </section>
        )}

        <details className="space-y-4 rounded-xl border bg-white p-5">
          <summary className="cursor-pointer font-semibold">Example dashboards with simulated data</summary>
          <p>The charts and experiment summaries below illustrate how the system could be evaluated. Their values do not measure this deployment.</p>
          <ABDeck />
          {currentResult && <ComparisonPanel result={currentResult} />}
          <PerformanceGraphs latestMetrics={null} />
        </details>
      </main>

      {/* Guided Demo - Floating button */}
      {API_BASE_URL && <GuidedDemo
        onQuerySubmit={(query) => handleQuery(query, { k: 4, top_k_bm25: 8, top_k_vec: 8, rrf_k: 60 }, currentVariant)}
        isQueryLoading={mutation.isPending}
      />}

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white mt-16">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-sm text-gray-600">
              Built with{' '}
              <a
                href="https://fastapi.tiangolo.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                FastAPI
              </a>
              ,{' '}
              <a
                href="https://nextjs.org/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                Next.js
              </a>
              ,{' '}
              <a
                href="https://www.trychroma.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                ChromaDB
              </a>
              {' & '}
              <a
                href="https://github.com/explodinggradients/ragas"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                RAGAS
              </a>
            </div>

            <div className="flex items-center gap-4 text-sm text-gray-600">
              <a
                href="https://github.com/cbratkovics/rag-pipeline"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-gray-900 transition-colors"
              >
                GitHub
              </a>
              <span>•</span>
              <a
                href="https://github.com/cbratkovics/rag-pipeline#readme"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-gray-900 transition-colors"
              >
                Documentation
              </a>
              <span>•</span>
              <span>© {new Date().getFullYear()}</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default function Home() {
  return (
    <MetricsProvider>
      <HomeContent />
    </MetricsProvider>
  )
}
