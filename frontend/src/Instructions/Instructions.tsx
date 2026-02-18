import React from 'react'

interface Instruction {
  step: number
  title: string
  description: string
}

interface InstructionsProps {
  instructions: Instruction[]
}

const Instructions: React.FC<InstructionsProps> = ({ instructions }) => {
  return (
    <div className="bg-white rounded-3xl shadow-lg p-8 border border-gray-100">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Getting Started</h2>
      <ul className="space-y-4">
        {instructions.map((instruction) => (
          <li key={instruction.step} className="flex gap-4">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold">
              {instruction.step}
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900 mb-1">{instruction.title}</h3>
              <p className="text-gray-600 text-sm whitespace-pre-wrap">{instruction.description}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default Instructions