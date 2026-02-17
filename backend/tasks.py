import uuid
from datetime import datetime

TASKS = {}
ASSIGNMENT = None

def create_assignment(description: str, tasks_data: list):
    """Create an assignment with multiple tasks"""
    global ASSIGNMENT
    
    assignment_id = str(uuid.uuid4())
    task_ids = []
    
    # Create individual tasks
    for task_data in tasks_data:
        task_id = str(uuid.uuid4())
        TASKS[task_id] = {
            "id": task_id,
            "assignment_id": assignment_id,
            "description": task_data["description"],
            "agent": task_data["agent"],
            "order": task_data.get("order", 0),
            "status": "queued",
            "output": None,
            "error": None,
            "created_at": datetime.utcnow().isoformat(),
            "started_at": None,
            "completed_at": None
        }
        task_ids.append(task_id)
    
    # Create assignment
    ASSIGNMENT = {
        "id": assignment_id,
        "description": description,
        "task_ids": task_ids,
        "status": "pending",
        "created_at": datetime.utcnow().isoformat(),
        "total_tasks": len(task_ids),
        "completed_tasks": 0,
        "failed_tasks": 0,
        "progress": 0
    }
    
    return ASSIGNMENT

def create_task(description, agent_key):
    task_id = str(uuid.uuid4())

    TASKS[task_id] = {
        "id": task_id,
        "description": description,
        "agent": agent_key,
        "status": "queued",
        "output": None,
        "error": None
    }

    return TASKS[task_id]

def update_task(task_id, **kwargs):
    if task_id in TASKS:
        TASKS[task_id].update(kwargs)
        
        # Update timestamps
        if kwargs.get("status") == "running":
            TASKS[task_id]["started_at"] = datetime.utcnow().isoformat()
        elif kwargs.get("status") in ["complete", "failed"]:
            TASKS[task_id]["completed_at"] = datetime.utcnow().isoformat()
        
        # Update assignment progress
        update_assignment_progress()

def update_assignment_progress():
    """Calculate and update assignment progress"""
    global ASSIGNMENT
    if not ASSIGNMENT:
        return
    
    tasks = [TASKS[tid] for tid in ASSIGNMENT["task_ids"]]
    completed = sum(1 for t in tasks if t["status"] == "complete")
    failed = sum(1 for t in tasks if t["status"] == "failed")
    total = len(tasks)
    
    ASSIGNMENT["completed_tasks"] = completed
    ASSIGNMENT["failed_tasks"] = failed
    ASSIGNMENT["progress"] = int((completed / total) * 100) if total > 0 else 0
    
    # Update assignment status
    if completed + failed == total:
        ASSIGNMENT["status"] = "complete" if failed == 0 else "completed_with_errors"
    elif any(t["status"] == "running" for t in tasks):
        ASSIGNMENT["status"] = "in_progress"

def get_task(task_id):
    return TASKS.get(task_id)

def get_all_tasks():
    return list(TASKS.values())

def get_assignment():
    return ASSIGNMENT

def get_assignment_tasks():
    """Get all tasks for the current assignment with agent info"""
    if not ASSIGNMENT:
        return []
    
    from agent import AGENTS
    tasks = []
    for task_id in ASSIGNMENT["task_ids"]:
        task = TASKS[task_id].copy()
        task["agent_name"] = AGENTS[task["agent"]]["name"]
        tasks.append(task)
    
    return sorted(tasks, key=lambda x: x.get("order", 0))

def get_assignment_results():
    """Get formatted results from completed assignment"""
    if not ASSIGNMENT:
        return {"error": "No assignment found"}
    
    from agent import AGENTS
    tasks = []
    for task_id in ASSIGNMENT["task_ids"]:
        task = TASKS[task_id].copy()
        task["agent_name"] = AGENTS[task["agent"]]["name"]
        tasks.append(task)
    
    # Sort by order
    tasks = sorted(tasks, key=lambda x: x.get("order", 0))
    
    # Format results
    results = []
    for task in tasks:
        results.append({
            "title": f"{task['agent_name']}: {task['description']}",
            "content": task.get("output", "No output available"),
            "status": task["status"],
            "error": task.get("error")
        })
    
    return {
        "assignment_id": ASSIGNMENT["id"],
        "description": ASSIGNMENT["description"],
        "status": ASSIGNMENT["status"],
        "results": results
    }
