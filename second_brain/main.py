#!/usr/bin/env python3
import json
import subprocess
from google import genai
from google.genai import types
from dotenv import load_dotenv
from pydantic import BaseModel
from typing import Optional, Union
import requests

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
    # result = os.system(command)
    result = subprocess.check_output(
        command,
        shell=True,
        encoding="utf-8",
    )
    print("result from cli tool", result)
    if not result:
        history.append(
            types.Content(
                role="model",
                parts=[
                    types.Part(
                        text=f"{command} is executed, but nothing was returned. I might want to verify its effect."
                    )
                ],
            )
        )
    else:
        history.append(types.Content(role="model", parts=[types.Part(text=result)]))
    return result


def askuser(llmquery):
    print("🔨 Askuser tool is called")
    print("🔨 ", llmquery)
    query = input("> ")
    history.append(types.Content(role="user", parts=[types.Part(text=query)]))
    return query


def get_weather(city: str):
    print("🔨 Tool Called: get_weather", city)
    url = f"https://wttr.in/{city}?format=%C+%t"
    response = requests.get(url)
    if response.status_code == 200:
        weather = f"The weather in {city} is {response.text}."
        history.append(types.Content(role="model", parts=[types.Part(text=weather)]))
        return weather
    return "Something went wrong"


def write_file(file_input: dict):
    """Writes content to a file."""
    try:
        filepath = file_input["filepath"]
        content = file_input["content"]
        with open(filepath, "w", encoding="utf-8") as f:
            f.write(content)
        msg = f"✅ Successfully written content to {filepath}"
        print(msg)
        history.append(types.Content(role="model", parts=[types.Part(text=msg)]))
        return msg
    except Exception as e:
        error_msg = f"❌ Failed to write file {filepath}: {e}"
        print(error_msg)
        history.append(types.Content(role="model", parts=[types.Part(text=error_msg)]))
        return error_msg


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
}


# # for inputs again and again
while query != "exit":
    # Add user input as Content object
    history.append(types.Content(role="user", parts=[types.Part(text=query)]))
    #
    response = chat()
    # Add model response to history
    history.append(types.Content(role="model", parts=[types.Part(text=response)]))
    resobj = json.loads(response)
    # print(resobj)
    if resobj.get("step") == "plan":
        print(f"🧠: {resobj.get('content')}")
        continue
    if "action" == resobj.get("step"):
        print(f"🧠: {resobj.get('content')}")
        tool = resobj.get("tool")
        tool_input = resobj.get("input")
        avaiable_tools[tool].get("fn")(tool_input)
        continue

    # continue the loop
    if "output" == resobj.get("step"):
        print(f"🧠: {resobj.get('content')}")
        query = input("👨‍💻 > ")
        history.append(types.Content(role="user", parts=[types.Part(text=query)]))
        continue
