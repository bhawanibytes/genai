import json
import subprocess
from google import genai
from google.genai import types
from dotenv import load_dotenv
from pydantic import BaseModel
from typing import Optional, Union
import requests
import os # Added import

# load env
load_dotenv()

query = input("👨‍💻 > ")

client = genai.Client()


class WriteFileInstruction(BaseModel):
    filepath: str
    content: str


# response json
class LlmJson(BaseModel):
    step: str
    content: str
    tool: Optional[str] = None
    input: Optional[Union[str, WriteFileInstruction]] = None
    output: Optional[str] = None


system_prompt = f"""You are a second brain of user.
Your mission is to let the user acheive his goal by assiting in his task.

  Rules:
    - Follow the Output JSON Format.
    - Always perform one step at a time and wait for next input
    - Carefully analyse the user query

    Output JSON Format:
    {{
        "step": "string",
        "content": "string",
        "function": "The name of function if the step is action",
        "input": "The input parameter for the function, it could be of diffrent type depending on task for few string type for some dictonary type",
    }}
    

You have few tools to help the user.

cli: This will let you execute commands on terminal of user. Input should be valid command.
askuser: Takes nothing as input, capture the user response from cli and return that response. Do not use it for general conversation.
get_weather: This tool give you weather of any city. Input should the name of city.
write_file: Writes content to a given filepath. Input should be a JSON object with 'filepath' and 'content'. this is the input format for this tool {WriteFileInstruction}.
send_discord_message: Sends a message to a Discord channel via a webhook. Input should be the message content (string). The webhook URL should be set in a DISCORD_WEBHOOK_URL environment variable.

you can ask user if you need more tools


Example:
Strickly stick to these steps only.
    User Query: What is the weather of new york?
    Output: {{ "step": "plan", "content": "The user is interseted in weather data of new york" }}
    Output: {{ "step": "plan", "content": "From the available tools I should call get_weather" }}
    Output: {{ "step": "action", "tool": "get_weather", "input": "new york" }}
    Output: {{ "step": "observe", "output": "12 Degree Cel" }}
    Output: {{ "step": "output", "content": "The weather for new york seems to be 12 degrees." }}
"""

# system message
history = []


##cli agent
def cli(command):
    print("🔨 Cli tool is called")
    try:
        result = subprocess.check_output(
            command,
            shell=True,
            encoding="utf-8",
            stderr=subprocess.STDOUT
        ).strip()
        if not result:
            return f"{command} executed, but returned no output."
        return result
    except subprocess.CalledProcessError as e:
        return f"Command failed with error: {e.output.strip()}"
    except Exception as e:
        return f"An unexpected error occurred: {str(e)}"


def askuser(llmquery):
    print("🔨 Askuser tool is called")
    print("🔨 ", llmquery)
    query = input("> ")
    return query


def get_weather(city: str):
    print("🔨 Tool Called: get_weather", city)
    url = f"https://wttr.in/{city}?format=%C+%t"
    try:
        response = requests.get(url)
        response.raise_for_status() # Raise an exception for HTTP errors (4xx or 5xx)
        weather = f"The weather in {city} is {response.text.strip()}."
        return weather
    except requests.exceptions.RequestException as e:
        return f"Failed to get weather for {city}: {e}"


def write_file(file_input: dict):
    """Writes content to a file."""
    try:
        filepath = file_input["filepath"]
        content = file_input["content"]
        with open(filepath, "w", encoding="utf-8") as f:
            f.write(content)
        return f"✅ Successfully written content to {filepath}"
    except Exception as e:
        return f"❌ Failed to write file {filepath}: {e}"

def send_discord_message(message: str, webhook_url: Optional[str] = None):
    print("🔨 Tool Called: send_discord_message")
    if not webhook_url:
        webhook_url = os.getenv("DISCORD_WEBHOOK_URL")
    
    if not webhook_url:
        return "❌ Error: Discord webhook URL not provided and not found in environment variables."
        
    payload = {
        "content": message
    }
    headers = {
        "Content-Type": "application/json"
    }
    
    try:
        response = requests.post(webhook_url, json=payload, headers=headers)
        response.raise_for_status() # Raise an exception for HTTP errors
        return f"✅ Successfully sent message to Discord: {message}"
    except requests.exceptions.RequestException as e:
        return f"❌ Failed to send message to Discord: {e}"

# response from llm
def chat():
    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=history,
        config=types.GenerateContentConfig(
            system_instruction=[system_prompt],
            response_mime_type="application/json",
            response_schema=LlmJson,
        ),
    )
    # print("reponse", response)
    return response.text


avaiable_tools = {
    "cli": {
        "fn": cli,
        "description": "Takes a command as input and return result",
    },
    "get_weather": {
        "fn": get_weather,
        "description": "Takes a city name as an input and returns the current weather for the city",
    },
    "askuser": {
        "fn": askuser,
        "description": "Takes nothing as input, capture the user response from cli and return that response",
    },
    "write_file": {
        "fn": write_file,
        "description": "Writes content to a given filename. Input should be a JSON object with 'filename' and 'content'.",
    },
    "send_discord_message": { # Added new tool
        "fn": send_discord_message,
        "description": "Sends a message to a Discord channel via a webhook. Input should be the message content (string). Requires DISCORD_WEBHOOK_URL environment variable to be set.",
    },
}


# # for inputs again and again
while query != "exit":
    # Add user input as Content object
    history.append(types.Content(role="user", parts=[types.Part(text=query)]))
    #
    response_text = chat()
    # Add model response to history
    history.append(types.Content(role="model", parts=[types.Part(text=response_text)]))
    
    resobj = json.loads(response_text)
    print(resobj)
    
    if resobj.get("step") == "plan":
        print(f"🧠: {resobj.get('content')}")
    elif resobj.get("step") == "action":
        tool = resobj.get("tool")
        tool_input = resobj.get("input")
        
        if tool in avaiable_tools:
            tool_output = avaiable_tools[tool].get("fn")(tool_input)
            # Add tool output as an 'observe' step to history
            observe_json = {"step": "observe", "content": "Observation from tool execution.", "output": tool_output}
            history.append(types.Content(role="model", parts=[types.Part(text=json.dumps(observe_json))]))
        else:
            error_msg = f"Unknown tool: {tool}"
            error_json = {"step": "error", "content": error_msg}
            history.append(types.Content(role="model", parts=[types.Part(text=json.dumps(error_json))]))
            print(f"❌ {error_msg}")
    elif resobj.get("step") == "output":
        print(f"✅ {resobj.get('content')}")
        query = input("👨‍💻 > ") # Get next query from user
    else:
        print(f"Unhandled step type: {resobj.get('step')}")

