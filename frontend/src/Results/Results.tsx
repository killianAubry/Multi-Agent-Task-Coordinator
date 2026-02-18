import React from 'react'
import CodeBlock from '../CodeBlock/CodeBlock'
import Steps from '../Steps/Steps'
import Summary from '../Summary/Summary'
import List from '../List/List'

interface Section {
  type: 'code' | 'steps' | 'summary' | 'list' | 'diagram'
  title: string
  content: string
}

interface CategorizedOutput {
  template: string
  sections: Section[]
}

interface Result {
  task_id: string
  agent_name: string
  description: string
  status: string
  error?: string
  categorized: CategorizedOutput
}

interface ResultsProps {
  results: Result[]
  assignmentDescription: string
}

const Results: React.FC<ResultsProps> = ({ results, assignmentDescription }) => {
  const renderSection = (section: Section, index: number) => {
    switch (section.type) {
      case 'code':
        return <CodeBlock key={index} content={section.content} title={section.title} />
      
      case 'steps':
        // Parse steps from content (assuming line-by-line or numbered format)
        const steps = section.content.split('\n').filter(s => s.trim()).map((step, i) => ({
          title: `Step ${i + 1}`,
          content: step.trim()
        }))
        return <Steps key={index} steps={steps} title={section.title} />
      
      case 'list':
        // Parse list items from content
        const items = section.content.split('\n').filter(s => s.trim()).map(item => ({
          content: item.trim().replace(/^[-*•]\s*/, '')
        }))
        return <List key={index} items={items} title={section.title} />
      
      case 'summary':
      default:
        return <Summary key={index} content={section.content} title={section.title} />
    }
  }

  if (results.length === 0) {
    return null
  }

  return (
    <div className="bg-white rounded-3xl shadow-lg p-8 border border-gray-100">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Final Results</h2>
        <p className="text-sm text-gray-600 mt-1">{assignmentDescription}</p>
      </div>

      <div className="space-y-8">
        {results.map((result, resultIndex) => (
          <div key={resultIndex} className="border-l-4 border-blue-500 pl-4">
            <div className="flex items-center gap-2 mb-4">
              <h3 className="text-lg font-semibold text-gray-900">{result.agent_name}</h3>
              {result.status === 'complete' && (
                <span className="badge badge-success badge-sm">Complete</span>
              )}
              {result.status === 'failed' && (
                <span className="badge badge-error badge-sm">Failed</span>
              )}
            </div>
            
            <p className="text-sm text-gray-600 mb-4">{result.description}</p>

            {result.error ? (
              <div className="alert alert-error">
                <svg xmlns="http://www.w3.org/2000/svg" className="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>{result.error}</span>
              </div>
            ) : (
              <div className="space-y-4">
                {result.categorized.sections.map((section, sectionIndex) => 
                  renderSection(section, sectionIndex)
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default Results