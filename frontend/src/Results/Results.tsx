import React, { useState } from 'react'
import Code from '../Code/Code'
import Accordian from '../Accordian/Accordian'

interface Result {
  title: string
  content: string
  status: string
  error?: string
}

interface ResultsProps {
  results: Result[]
  assignmentDescription: string
}

const Results: React.FC<ResultsProps> = ({ results, assignmentDescription }) => {
  const [viewMode, setViewMode] = useState<'accordion' | 'code'>('accordion')

  if (results.length === 0) {
    return null
  }

  // Combine all results into one code block for code view
  const combinedCode = results
    .map(result => `// ${result.title}\n${result.content}\n\n`)
    .join('\n')

  return (
    <div className="bg-white rounded-3xl shadow-lg p-8 border border-gray-100">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Final Results</h2>
          <p className="text-sm text-gray-600 mt-1">{assignmentDescription}</p>
        </div>
        <div className="btn-group">
          <button
            className={`btn btn-sm ${viewMode === 'accordion' ? 'btn-active' : ''}`}
            onClick={() => setViewMode('accordion')}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
            Organized
          </button>
          <button
            className={`btn btn-sm ${viewMode === 'code' ? 'btn-active' : ''}`}
            onClick={() => setViewMode('code')}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
            </svg>
            Code
          </button>
        </div>
      </div>

      {viewMode === 'accordion' ? (
        <Accordian items={results} />
      ) : (
        <Code content={combinedCode} />
      )}
    </div>
  )
}

export default Results