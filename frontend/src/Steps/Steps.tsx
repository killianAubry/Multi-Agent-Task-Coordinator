import React from 'react'

interface Step {
  title: string
  content: string
}

interface StepsProps {
  steps: Step[]
  title?: string
}

const Steps: React.FC<StepsProps> = ({ steps, title }) => {
  return (
    <div className="mb-4">
      {title && <h4 className="text-sm font-semibold text-gray-700 mb-3">{title}</h4>}
      <ul className="steps steps-vertical w-full">
        {steps.map((step, index) => (
          <li key={index} className="step step-primary">
            <div className="text-left w-full">
              <div className="font-medium text-gray-900">{step.title || `Step ${index + 1}`}</div>
              <div className="text-sm text-gray-600 mt-1 whitespace-pre-wrap">{step.content}</div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default Steps