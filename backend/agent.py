from groq import Groq
import os
import json
import re
import traceback

AGENTS = {
    "research": {
        "name": "Research Agent",
        "system_prompt": "You are a research assistant. Provide structured, concise research summaries."
    },
    "coder": {
        "name": "Code Agent",
        "system_prompt": """You are a senior software engineer. Write clean, production-ready code with explanations.

IMPORTANT: When writing code, ALWAYS use this format:
```language
// filepath: path/to/file.ext
code here
```

For example:
```python
// filepath: calculator.py
def add(a, b):
    return a + b
```

This helps organize your code into proper files."""
    },
    "reviewer": {
        "name": "Review Agent",
        "system_prompt": "You are a strict code reviewer. Provide constructive feedback and improvement suggestions."
    },
    "organizer": {
        "name": "Output Organizer",
        "system_prompt": """You are an output organization agent. Your job is to carefully analyze all agent responses and create a well-organized summary.

INSTRUCTIONS:
1. Read through ALL agent outputs carefully
2. Extract EVERY code block (look for ```language blocks)
3. Create detailed, actionable instructions

Return ONLY valid JSON with this structure:
{
    "agent_responses": [
        {
            "agent": "Agent Name",
            "summary": "Complete detailed summary of what this agent accomplished. Include ALL important details, NOT just one sentence."
        }
    ],
    "code_files": [
        {
            "filename": "example.py",
            "language": "python",
            "content": "complete code content here"
        }
    ],
    "instructions": [
        {
            "step": 1,
            "title": "Clear step title",
            "description": "Detailed, specific instructions on what to do. Be thorough and helpful."
        }
    ]
}

CRITICAL RULES:
- Agent summaries must be detailed paragraphs (minimum 3-4 sentences)
- Extract ALL code blocks from coder agents
- If you see code in backticks (```), extract it and determine the filename
- Create 5-10 step instructions that are specific and actionable
- Don't just say "review the outputs" - give real guidance"""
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
        model="llama-3.3-70b-versatile",
        temperature=0.5,
        max_tokens=8000
    )
    
    return chat_completion.choices[0].message.content or ""

def extract_code_blocks(text: str) -> list:
    """Extract code blocks from markdown-style text"""
    code_blocks = []
    # Match ```language\ncode\n``` patterns
    pattern = r'```(\w+)\n(.*?)```'
    matches = re.finditer(pattern, text, re.DOTALL)
    
    for i, match in enumerate(matches):
        language = match.group(1)
        code = match.group(2).strip()
        
        # Try to extract filename from comments
        filename = None
        first_line = code.split('\n')[0]
        if 'filepath:' in first_line:
            filename = first_line.split('filepath:')[-1].strip().strip('/')
            # Remove the filepath comment from code
            code = '\n'.join(code.split('\n')[1:]).strip()
        
        if not filename:
            # Generate filename based on language
            ext_map = {
                'python': 'py', 'javascript': 'js', 'typescript': 'ts',
                'html': 'html', 'css': 'css', 'jsx': 'jsx', 'tsx': 'tsx'
            }
            ext = ext_map.get(language.lower(), 'txt')
            filename = f"file_{i+1}.{ext}"
        
        code_blocks.append({
            "filename": filename,
            "language": language.lower(),
            "content": code
        })
    
    return code_blocks

def organize_outputs(tasks_with_outputs: list) -> dict:
    """Organize all agent outputs into structured sections"""
    print(f"organize_outputs called with {len(tasks_with_outputs)} tasks")
    
    organizer = AGENTS["organizer"]
    
    # First, try to extract code blocks directly
    all_code_blocks = []
    for task in tasks_with_outputs:
        if task.get('output'):
            blocks = extract_code_blocks(task['output'])
            all_code_blocks.extend(blocks)
    
    print(f"Extracted {len(all_code_blocks)} code blocks directly")
    
    # Compile all agent outputs
    compiled_output = "AGENT OUTPUTS TO ORGANIZE:\n\n"
    for task in tasks_with_outputs:
        compiled_output += f"{'='*60}\n"
        compiled_output += f"AGENT: {task['agent_name']}\n"
        compiled_output += f"TASK: {task['description']}\n"
        compiled_output += f"{'='*60}\n"
        compiled_output += f"{task['output']}\n\n"
    
    print(f"Compiled output length: {len(compiled_output)}")
    
    prompt = f"""{compiled_output}

Analyze the above agent outputs and organize them into three sections.
Pay special attention to extracting ALL code blocks and creating detailed summaries.
Return ONLY valid JSON with no additional text."""
    
    try:
        print("Calling LLM for organization...")
        response = call_llm(organizer["system_prompt"], prompt)
        print(f"LLM response received, length: {len(response)}")
        
        # Try to extract JSON from response
        json_match = re.search(r'\{.*\}', response, re.DOTALL)
        if json_match:
            json_str = json_match.group()
            organized = json.loads(json_str)
        else:
            organized = json.loads(response)
        
        # Validate and enhance structure
        if "agent_responses" not in organized:
            organized["agent_responses"] = []
        if "code_files" not in organized:
            organized["code_files"] = []
        if "instructions" not in organized:
            organized["instructions"] = []
        
        # If organizer didn't find code, use our extracted blocks
        if len(organized["code_files"]) == 0 and len(all_code_blocks) > 0:
            print(f"Organizer missed code, using {len(all_code_blocks)} extracted blocks")
            organized["code_files"] = all_code_blocks
        
        # Ensure agent responses are detailed
        if len(organized["agent_responses"]) == 0:
            organized["agent_responses"] = [
                {
                    "agent": task["agent_name"],
                    "summary": task.get("output", "No output")[:1000]
                }
                for task in tasks_with_outputs
            ]
        
        # Ensure instructions are meaningful
        if len(organized["instructions"]) < 3:
            organized["instructions"] = [
                {
                    "step": 1,
                    "title": "Review Agent Outputs",
                    "description": "Read through each agent's contribution in the accordion above to understand the complete solution."
                },
                {
                    "step": 2,
                    "title": "Set Up Your Project",
                    "description": "Create a new project directory and set up your development environment with the necessary tools and dependencies."
                },
                {
                    "step": 3,
                    "title": "Implement the Code",
                    "description": "Copy the code files from the section above into your project, following the file structure provided."
                },
                {
                    "step": 4,
                    "title": "Test Your Implementation",
                    "description": "Run the code and verify that everything works as expected. Make adjustments based on the reviewer's feedback."
                },
                {
                    "step": 5,
                    "title": "Refine and Deploy",
                    "description": "Polish the implementation, fix any issues, and prepare for deployment or further development."
                }
            ]
        
        print(f"Successfully organized: {len(organized['agent_responses'])} responses, {len(organized['code_files'])} files, {len(organized['instructions'])} instructions")
        return organized
        
    except Exception as e:
        print(f"Error organizing outputs: {e}")
        traceback.print_exc()
        
        # Enhanced fallback structure
        fallback = {
            "agent_responses": [
                {
                    "agent": task["agent_name"],
                    "summary": task.get("output", "No output")[:1000]
                }
                for task in tasks_with_outputs
            ],
            "code_files": all_code_blocks,
            "instructions": [
                {
                    "step": 1,
                    "title": "Review Agent Outputs",
                    "description": "Read through each agent's contribution in the accordion above to understand the complete solution."
                },
                {
                    "step": 2,
                    "title": "Set Up Your Project",
                    "description": "Create a new project directory and set up your development environment."
                },
                {
                    "step": 3,
                    "title": "Implement the Code",
                    "description": "Use the code provided in the Code Files section below to build your implementation."
                },
                {
                    "step": 4,
                    "title": "Test and Verify",
                    "description": "Test your implementation thoroughly to ensure it works correctly."
                },
                {
                    "step": 5,
                    "title": "Refine and Improve",
                    "description": "Based on the reviewer's feedback, make improvements and optimizations."
                }
            ]
        }
        print(f"Using fallback structure")
        return fallback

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
        # Try to extract JSON from response
        json_match = re.search(r'\[.*\]', response, re.DOTALL)
        if json_match:
            tasks = json.loads(json_match.group())
        else:
            tasks = json.loads(response)
        return tasks
    except:
        return [{
            "description": assignment_description,
            "agent": "research",
            "order": 1
        }]
