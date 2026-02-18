from agent import AGENTS, call_llm, organize_outputs
from tasks import update_task, get_task, get_assignment_tasks, set_organized_output, get_assignment
import traceback

def run_task(task):
    try:
        update_task(task["id"], status="running")

        agent = AGENTS[task["agent"]]

        # Get raw output from agent
        raw_output = call_llm(
            system_prompt=agent["system_prompt"],
            user_prompt=task["description"]
        )

        update_task(
            task["id"],
            status="complete",
            output=raw_output
        )

    except Exception as e:
        update_task(
            task["id"],
            status="failed",
            error=str(e) + "\n" + traceback.format_exc()
        )

def run_assignment(assignment):
    """Run all tasks in an assignment sequentially, then organize outputs"""
    print(f"Starting assignment: {assignment['id']}")
    
    # Run all tasks
    for task_id in assignment["task_ids"]:
        task = get_task(task_id)
        if task:
            print(f"Running task: {task['description'][:50]}...")
            run_task(task)
    
    print("All tasks complete, organizing outputs...")
    
    # After all tasks complete, organize the outputs
    tasks_with_outputs = get_assignment_tasks()
    completed_tasks = [t for t in tasks_with_outputs if t["status"] == "complete"]
    
    print(f"Completed tasks: {len(completed_tasks)}")
    
    if completed_tasks:
        print("Calling organize_outputs...")
        try:
            organized = organize_outputs(completed_tasks)
            print(f"Organized output: {organized}")
            set_organized_output(organized)
            print("Organized output saved!")
        except Exception as e:
            print(f"Error organizing outputs: {e}")
            traceback.print_exc()
            # Set a fallback
            fallback = {
                "agent_responses": [
                    {
                        "agent": t["agent_name"],
                        "summary": t.get("output", "No output")[:500]
                    }
                    for t in completed_tasks
                ],
                "code_files": [],
                "instructions": [
                    {
                        "step": 1,
                        "title": "Review Outputs",
                        "description": "Check the agent responses above for details."
                    }
                ]
            }
            set_organized_output(fallback)
    else:
        print("No completed tasks to organize")
