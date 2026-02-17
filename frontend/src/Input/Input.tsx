import React, { useState } from 'react'
import './input.css'
import '../index.css'

interface InputProps {
  onSubmit: (input: string) => void
  loading?: boolean
}

const Input: React.FC<InputProps> = ({ onSubmit, loading = false }) => {
  const [inputValue, setInputValue] = useState('')

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (inputValue.trim() && !loading) {
      onSubmit(inputValue)
    }
  }

  return (
    <div className="w-full max-w-screen-lg mx-auto px-4">
      <form className="flex flex-col gap-2" onSubmit={handleSubmit}>
        <fieldset className="contents">
          <div className="flex flex-col">
            <label htmlFor="input" className="font-semibold text-lg">Enter assignment description</label>
            <textarea 
              name="input" 
              id="input" 
              rows={5} 
              maxLength={500} 
              required
              disabled={loading}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Eg. Build a REST API for a task management system with user authentication and CRUD operations. [Max 500 chars]"
              className="rounded-lg p-4 bg-black/5 border-2 border-solid border-black/10 font-mono font-medium text-sm disabled:opacity-50"></textarea>
          </div>
          <button 
            type="submit"
            disabled={loading}
            className="rounded-lg p-3 bg-green-500/20 border-2 border-solid border-green-500/20 transition-colors hover:bg-green-500/40 font-medium text-base leading-none flex flex-row items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
            {loading ? (
              <>
                <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span className="font-bold">Processing...</span>
              </>
            ) : (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
                  <path fillRule="evenodd" d="M14.615 1.595a.75.75 0 01.359.852L12.982 9.75h7.268a.75.75 0 01.548 1.262l-10.5 11.25a.75.75 0 01-1.272-.71l1.992-7.302H3.75a.75.75 0 01-.548-1.262l10.5-11.25a.75.75 0 01.913-.143z" clipRule="evenodd"></path>
                </svg>
                <span className="font-bold">Generate tasks now!</span>
              </>
            )}
          </button>
        </fieldset>
      </form>
    </div>
  )
}

export default Input