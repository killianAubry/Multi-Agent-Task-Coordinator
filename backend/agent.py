from groq import Groq
import os
import json

AGENTS = {
    "research": {
        "name": "Research Agent",
        "system_prompt": "You are a research assistant. Provide structured, concise research summaries."
    },
    "coder": {
        "name": "Code Agent",
        "system_prompt": "You are a senior software engineer. Write clean, production-ready code."
    },
    "reviewer": {
        "name": "Review Agent",
        "system_prompt": "You are a strict code reviewer. Provide constructive feedback."
    }
}

def call_llm(system_prompt: str, user_prompt: str) -> str:
    """Call Groq API"""
    client = Groq(api_key=os.environ.get("GROQ_API_KEY"))
    
    chat_completion = client.chat.completions.create(
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt}
        ],
        model="llama-3.3-70b-versatile",  # or "mixtral-8x7b-32768"
        temperature=0.7,
        max_tokens=4096
    )
    
    return chat_completion.choices[0].message.content or ""

def split_assignment(assignment_description: str) -> list:
    """Split assignment into tasks and assign to appropriate agents"""
    system_prompt = """You are a project coordinator. Given an assignment description, break it down into specific tasks.
    For each task, determine which agent should handle it: research, coder, or reviewer.
    
    Return a JSON array of tasks with this structure:
    [
        {
            "description": "Task description",
            "agent": "research|coder|reviewer",
            "order": 1
        }
    ]
    
    Only return valid JSON, no additional text."""
    
    response = call_llm(system_prompt, assignment_description)
    
    try:
        tasks = json.loads(response)
        return tasks
    except:
        return [{
            "description": assignment_description,
            "agent": "research",
            "order": 1
        }]
