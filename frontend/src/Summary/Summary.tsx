import React from 'react'

interface SummaryProps {
  content: string
  title?: string
}

const Summary: React.FC<SummaryProps> = ({ content, title }) => {
  return (
    <div className="mb-4">
      {title && <h4 className="text-sm font-semibold text-gray-700 mb-2">{title}</h4>}
      <div className="prose prose-sm max-w-none">
        <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{content}</p>
      </div>
    </div>
  )
}

export default Summary