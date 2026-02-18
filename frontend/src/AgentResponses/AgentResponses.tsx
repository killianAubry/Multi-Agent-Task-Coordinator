import React from 'react'

interface AgentResponse {
  agent: string
  summary: string
}

interface AgentResponsesProps {
  responses: AgentResponse[]
}

const AgentResponses: React.FC<AgentResponsesProps> = ({ responses }) => {
  return (
    <div className="bg-white rounded-3xl shadow-lg p-8 border border-gray-100">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Agent Responses</h2>
      
      {!responses || responses.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          No agent responses yet. Waiting for agents to complete...
        </div>
      ) : (
        <div className="space-y-2">
          {responses.map((response, index) => (
            <div key={index} className="collapse collapse-arrow bg-base-200">
              <input type="radio" name="agent-accordion" defaultChecked={index === 0} />
              <div className="collapse-title text-lg font-medium">
                {response.agent}
              </div>
              <div className="collapse-content">
                <div className="pt-4 text-gray-700 whitespace-pre-wrap leading-relaxed max-h-96 overflow-y-auto">
                  {response.summary}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default AgentResponses