from fastapi import FastAPI, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from tasks import (
    create_task, 
    get_all_tasks, 
    get_task, 
    create_assignment,
    get_assignment,
    get_assignment_tasks,
    get_assignment_results
)
from executor import run_task, run_assignment
from agent import split_assignment
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

app = FastAPI()

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Vite default port
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class AssignmentRequest(BaseModel):
    description: str

@app.get("/")
def read_root():
    return {"status": "MAT Coordinator API"}

@app.get("/tasks")
def list_tasks():
    return get_all_tasks()

@app.post("/tasks")
def create_new_task(description: str, agent: str):
    return create_task(description, agent)

@app.post("/run/{task_id}")
def run(task_id: str, background_tasks: BackgroundTasks):
    task = get_task(task_id)
    background_tasks.add_task(run_task, task)
    return {"message": "Task started"}

@app.post("/assignment")
def create_new_assignment(request: AssignmentRequest, background_tasks: BackgroundTasks):
    """Create assignment from description and start processing"""
    # Split assignment into tasks
    tasks_data = split_assignment(request.description)
    
    # Create assignment and tasks
    assignment = create_assignment(request.description, tasks_data)
    
    # Start processing in background
    background_tasks.add_task(run_assignment, assignment)
    
    return assignment

@app.get("/assignment")
def get_current_assignment():
    """Get current assignment status and progress"""
    assignment = get_assignment()
    if not assignment:
        return {"error": "No assignment found"}
    return assignment

@app.get("/assignment/tasks")
def get_assignment_task_list():
    """Get all tasks for current assignment with details"""
    return get_assignment_tasks()

@app.get("/assignment/results")
def get_assignment_results_endpoint():
    """Get formatted results from completed assignment"""
    return get_assignment_results()
