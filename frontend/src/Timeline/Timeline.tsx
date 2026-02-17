import React from 'react'

interface Task {
  id: string
  description: string
  agent: string
  agent_name: string
  status: string
  order: number
  error?: string
}

interface TimelineProps {
  tasks: Task[]
}

const Timeline: React.FC<TimelineProps> = ({ tasks }) => {
  const getStepClass = (status: string) => {
    if (status === 'complete') return 'step step-primary'
    if (status === 'running') return 'step step-accent'
    if (status === 'failed') return 'step step-error'
    return 'step'
  }

  return (
    <ul className="steps steps-vertical w-full">
      {tasks.map((task) => (
        <li key={task.id} className={getStepClass(task.status)}>
          <div className="text-left">
            <div className="font-medium">{task.agent_name}</div>
            <div className="text-sm text-gray-600 truncate max-w-xs">
              {task.description}
            </div>
            {task.error && (
              <div className="text-xs text-red-600 mt-1">
                Error: Click to resolve
              </div>
            )}
          </div>
        </li>
      ))}
    </ul>
  )
}

export default Timeline