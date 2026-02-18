import React from 'react'
import { Light as SyntaxHighlighter } from 'react-syntax-highlighter'
import { atomOneDark } from 'react-syntax-highlighter/dist/esm/styles/hljs'
import python from 'react-syntax-highlighter/dist/esm/languages/hljs/python'
import javascript from 'react-syntax-highlighter/dist/esm/languages/hljs/javascript'
import typescript from 'react-syntax-highlighter/dist/esm/languages/hljs/typescript'

SyntaxHighlighter.registerLanguage('python', python)
SyntaxHighlighter.registerLanguage('javascript', javascript)
SyntaxHighlighter.registerLanguage('typescript', typescript)

interface CodeBlockProps {
  content: string
  title?: string
  language?: string
}

const CodeBlock: React.FC<CodeBlockProps> = ({ content, title, language = 'javascript' }) => {
  return (
    <div className="mb-4">
      {title && <h4 className="text-sm font-semibold text-gray-700 mb-2">{title}</h4>}
      <div className="rounded-lg overflow-hidden">
        <SyntaxHighlighter
          language={language}
          style={atomOneDark}
          customStyle={{
            padding: '1rem',
            fontSize: '0.875rem',
            lineHeight: '1.5'
          }}
        >
          {content}
        </SyntaxHighlighter>
      </div>
    </div>
  )
}

export default CodeBlock