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

interface TableProps {
  tasks: Task[]
}

const Table: React.FC<TableProps> = ({ tasks }) => {
  const getStatusBadge = (status: string) => {
    const badges = {
      queued: 'bg-gray-100 text-gray-800',
      running: 'bg-blue-100 text-blue-800',
      complete: 'bg-green-100 text-green-800',
      failed: 'bg-red-100 text-red-800'
    }
    return badges[status as keyof typeof badges] || badges.queued
  }

  const getStatusText = (status: string) => {
    return status.charAt(0).toUpperCase() + status.slice(1)
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left text-gray-500">
        <thead className="text-xs text-gray-700 uppercase bg-gray-50">
          <tr>
            <th scope="col" className="px-4 py-3">Agent</th>
            <th scope="col" className="px-4 py-3">Task</th>
            <th scope="col" className="px-4 py-3">Status</th>
            <th scope="col" className="px-4 py-3">ID</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => (
            <tr key={task.id} className="bg-white border-b hover:bg-gray-50">
              <td className="px-4 py-3 font-medium text-gray-900">{task.agent_name}</td>
              <td className="px-4 py-3 truncate max-w-xs">{task.description}</td>
              <td className="px-4 py-3">
                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusBadge(task.status)}`}>
                  {getStatusText(task.status)}
                </span>
              </td>
              <td className="px-4 py-3 font-mono text-xs">{task.id.slice(0, 8)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default Table