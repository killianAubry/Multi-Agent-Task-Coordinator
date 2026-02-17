import React from 'react'

interface AccordionItem {
  title: string
  content: string
  status?: string
  error?: string
}

interface AccordianProps {
  items: AccordionItem[]
}

const Accordian: React.FC<AccordianProps> = ({ items }) => {
  return (
    <div className="space-y-2">
      {items.map((item, index) => (
        <div key={index} className="collapse collapse-arrow bg-base-100 border border-base-300">
          <input type="radio" name="results-accordion" defaultChecked={index === 0} />
          <div className="collapse-title font-semibold flex items-center gap-2">
            {item.title}
            {item.status === 'failed' && (
              <span className="badge badge-error badge-sm">Failed</span>
            )}
            {item.status === 'complete' && (
              <span className="badge badge-success badge-sm">Complete</span>
            )}
          </div>
          <div className="collapse-content text-sm">
            {item.error ? (
              <div className="text-red-600">
                <strong>Error:</strong> {item.error}
              </div>
            ) : (
              <div className="whitespace-pre-wrap">{item.content}</div>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}

export default Accordian