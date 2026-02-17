import { StrictMode, useState, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import Navbar from './Navbar/Navbar.tsx'
import Card from './Card/Card.tsx'
import Input from './Input/Input.tsx'
import Timeline from './Timeline/Timeline.tsx'
import Table from './Table/Table.tsx'
import Results from './Results/Results.tsx'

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

interface Result {
  title: string
  content: string
  status: string
  error?: string
}

const App = () => {
  const [showDashboard, setShowDashboard] = useState(false)
  const [assignment, setAssignment] = useState<Assignment | null>(null)
  const [tasks, setTasks] = useState<Task[]>([])
  const [results, setResults] = useState<Result[]>([])
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (input: string) => {
    setLoading(true)
    try {
      // Create assignment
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
      
      // Start polling for updates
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
        // Fetch assignment status
        const assignmentRes = await fetch(`${API_URL}/assignment`)
        const assignmentData = await assignmentRes.json()
        setAssignment(assignmentData)
        
        // Fetch tasks
        const tasksRes = await fetch(`${API_URL}/assignment/tasks`)
        const tasksData = await tasksRes.json()
        setTasks(tasksData)
        
        // Fetch results if assignment is complete
        if (assignmentData.status === 'complete' || 
            assignmentData.status === 'completed_with_errors') {
          const resultsRes = await fetch(`${API_URL}/assignment/results`)
          const resultsData = await resultsRes.json()
          setResults(resultsData.results || [])
          clearInterval(interval)
        }
      } catch (error) {
        console.error('Error polling updates:', error)
      }
    }, 2000) // Poll every 2 seconds

    // Cleanup on unmount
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

              {/* Results Section */}
              {results.length > 0 && (
                <Results 
                  results={results} 
                  assignmentDescription={assignment?.description || ''} 
                />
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
