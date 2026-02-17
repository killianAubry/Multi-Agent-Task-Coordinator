from agent import AGENTS, call_llm
from tasks import update_task, get_task
import traceback
import asyncio

def run_task(task):
    try:
        update_task(task["id"], status="running")

        agent = AGENTS[task["agent"]]

        response = call_llm(
            system_prompt=agent["system_prompt"],
            user_prompt=task["description"]
        )

        update_task(
            task["id"],
            status="complete",
            output=response
        )

    except Exception as e:
        update_task(
            task["id"],
            status="failed",
            error=str(e) + "\n" + traceback.format_exc()
        )

def run_assignment(assignment):
    """Run all tasks in an assignment sequentially"""
    for task_id in assignment["task_ids"]:
        task = get_task(task_id)
        if task:
            run_task(task)
