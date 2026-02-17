import React from 'react'

interface CodeProps {
  content: string
  title?: string
}

const Code: React.FC<CodeProps> = ({ content, title }) => {
  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
      {title && <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>}
      <div className="bg-gray-900 rounded-lg p-4 overflow-x-auto">
        <pre className="text-sm text-gray-100 font-mono whitespace-pre-wrap">
          {content}
        </pre>
      </div>
    </div>
  )
}

export default Code