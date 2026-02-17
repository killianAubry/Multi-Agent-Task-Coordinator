# MAT Coordinator

Multi-Agent Task Coordinator - An AI-powered task management system that distributes work across specialized agents.

## Features

-  **Multi-Agent System**: Research, Code, and Review agents working together
-  **Real-time Dashboard**: Track progress, tasks, and agent status
-  **Task Distribution**: Automatically splits assignments into tasks
-  **Progress Tracking**: Live updates on task completion and errors
-  **Results Display**: View formatted outputs from all agents

## Tech Stack

### Backend
- **FastAPI**: Modern Python web framework
- **Groq API**: LLM for task planning and execution
- **Python 3.14**: Core backend logic

### Frontend
- **React + TypeScript**: Component-based UI
- **Vite**: Fast build tool and dev server
- **Tailwind CSS**: Utility-first styling
- **DaisyUI**: Component library

## Setup

### Backend

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
pip install fastapi uvicorn groq python-dotenv
```

3. Create `.env` file:
```bash
GROQ_API_KEY=your-api-key-here
```

4. Run the server:
```bash
uvicorn main:app --reload
```

The API will be available at `http://localhost:8000`

### Frontend

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Run the dev server:
```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## Usage

1. **Enter Assignment**: Describe your task in the input field
2. **Generate Tasks**: AI splits the assignment into subtasks for different agents
3. **Monitor Progress**: Watch real-time updates on the dashboard
4. **View Results**: See formatted outputs once tasks complete

## Project Structure

```
MAT Coordinator/
├── backend/
│   ├── main.py          # FastAPI app and routes
│   ├── agent.py         # Agent definitions and LLM calls
│   ├── tasks.py         # Task and assignment management
│   ├── executor.py      # Task execution logic
│   └── .env             # Environment variables
├── frontend/
│   ├── src/
│   │   ├── main.tsx     # App entry point
│   │   ├── Input/       # Input component
│   │   ├── Navbar/      # Navigation bar
│   │   ├── Card/        # Stats cards
│   │   ├── Timeline/    # Progress timeline
│   │   ├── Table/       # Agent status table
│   │   ├── Results/     # Results display
│   │   ├── Code/        # Code viewer
│   │   └── Accordian/   # Accordion component
│   └── package.json
└── README.md
```

## API Endpoints

- `POST /assignment` - Create new assignment
- `GET /assignment` - Get current assignment status
- `GET /assignment/tasks` - Get all tasks with details
- `GET /assignment/results` - Get formatted results

## License

MIT

## Contributing

Contributions welcome! Please open an issue or PR.
