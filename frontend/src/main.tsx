import { StrictMode, useState, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import Navbar from './Navbar/Navbar.tsx'
import Card from './Card/Card.tsx'
import Input from './Input/Input.tsx'
import Timeline from './Timeline/Timeline.tsx'
import Table from './Table/Table.tsx'
import AgentResponses from './AgentResponses/AgentResponses.tsx'
import CodeFiles from './CodeFiles/CodeFiles.tsx'
import Instructions from './Instructions/Instructions.tsx'

const API_URL = 'http://localhost:8000'

interface Assignment {
  id: string
  description: string
  status: string
  total_tasks: number
  completed_tasks: number
  failed_tasks: number
  progress: number
}

interface Task {
  id: string
  description: string
  agent: string
  agent_name: string
  status: string
  order: number
  error?: string
}

interface AgentResponse {
  agent: string
  summary: string
}

interface CodeFile {
  filename: string
  language: string
  content: string
}

interface Instruction {
  step: number
  title: string
  description: string
}

interface OrganizedOutput {
  agent_responses: AgentResponse[]
  code_files: CodeFile[]
  instructions: Instruction[]
}

const App = () => {
  const [showDashboard, setShowDashboard] = useState(false)
  const [assignment, setAssignment] = useState<Assignment | null>(null)
  const [tasks, setTasks] = useState<Task[]>([])
  const [organizedOutput, setOrganizedOutput] = useState<OrganizedOutput | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (input: string) => {
    setLoading(true)
    setOrganizedOutput(null) // Reset previous results
    try {
      const response = await fetch(`${API_URL}/assignment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ description: input }),
      })
      
      const data = await response.json()
      setAssignment(data)
      setShowDashboard(true)
      
      startPolling()
    } catch (error) {
      console.error('Error creating assignment:', error)
    } finally {
      setLoading(false)
    }
  }

  const startPolling = () => {
    const interval = setInterval(async () => {
      try {
        const assignmentRes = await fetch(`${API_URL}/assignment`)
        const assignmentData = await assignmentRes.json()
        console.log('Assignment status:', assignmentData)
        setAssignment(assignmentData)
        
        const tasksRes = await fetch(`${API_URL}/assignment/tasks`)
        const tasksData = await tasksRes.json()
        console.log('Tasks:', tasksData)
        setTasks(tasksData)
        
        if (assignmentData.status === 'complete' || 
            assignmentData.status === 'completed_with_errors') {
          console.log('Assignment complete, fetching results...')
          const resultsRes = await fetch(`${API_URL}/assignment/results`)
          const resultsData = await resultsRes.json()
          console.log('Results data:', resultsData)
          console.log('Organized output:', resultsData.organized_output)
          setOrganizedOutput(resultsData.organized_output)
          clearInterval(interval)
        }
      } catch (error) {
        console.error('Error polling updates:', error)
      }
    }, 2000)

    return () => clearInterval(interval)
  }

  useEffect(() => {
    if (showDashboard) {
      const cleanup = startPolling()
      return cleanup
    }
  }, [showDashboard])

  return (
    <>
      <Navbar />
      <div className="bg-gray-50 min-h-screen">
        {!showDashboard ? (
          <div className="flex items-center justify-center min-h-screen">
            <Input onSubmit={handleSubmit} loading={loading} />
          </div>
        ) : (
          <div className="animate-fadeIn pt-24 md:pt-32 pb-8">
            <div className="max-w-screen-lg mx-auto px-4 space-y-8">
              <Card 
                totalTasks={assignment?.total_tasks || 0}
                completedTasks={assignment?.completed_tasks || 0}
                progress={assignment?.progress || 0}
                issues={assignment?.failed_tasks || 0}
              />
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white rounded-3xl shadow-lg p-8 border border-gray-100">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Progress Timeline</h2>
                  <Timeline tasks={tasks} />
                </div>
                
                <div className="bg-white rounded-3xl shadow-lg p-8 border border-gray-100">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Active Agents</h2>
                  <Table tasks={tasks} />
                </div>
              </div>

              {/* Organized Results - Three Sections */}
              {organizedOutput && (
                <div className="space-y-8">
                  {/* Section 1: Agent Responses */}
                  <AgentResponses responses={organizedOutput.agent_responses} />
                  
                  {/* Section 2: Code Files */}
                  <CodeFiles files={organizedOutput.code_files} />
                  
                  {/* Section 3: Instructions */}
                  <Instructions instructions={organizedOutput.instructions} />
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
