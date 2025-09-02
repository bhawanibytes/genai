from openai import OpenAI
from dotenv import load_dotenv
import os
from pydantic import BaseModel
from typing import Optional

# load env
load_dotenv()

query = input("> ")

# response json
class LlmJson(BaseModel):
    step: str
    content: str
    tool: Optional[str] = None
    input: Optional[str] = None
    output: Optional[str] = None

system_prompt = """You are a second brain of user.
Your mission is to let the user acheive his goal by assiting in his task.

Rules: 
1. Always ask user for permission before you executing commands on his system.

You have few tools to help the user.

cli: this will let you execute commands on terminal of user.
askuser: this will let you ask something thing from the user
get_weather: this tool give you weather of any city.

you can ask user if you need more tools


Example:
    User Query: What is the weather of new york?
    Output: {{ "step": "plan", "content": "The user is interseted in weather data of new york" }}
    Output: {{ "step": "plan", "content": "From the available tools I should call get_weather" }}
    Output: {{ "step": "action", "tool": "get_weather", "input": "new york" }}
    Output: {{ "step": "observe", "output": "12 Degree Cel" }}
    Output: {{ "step": "output", "content": "The weather for new york seems to be 12 degrees." }}
"""


client = OpenAI(
    api_key=os.getenv("GEMINI_API_KEY"),
    base_url="https://generativelanguage.googleapis.com/v1beta/openai/",
)

def cli(command):
    print("🤖 Cli tool is called")
    result = os.system(command)
    print("result from cli tool", result)
    return result


def askuser(llmquery):
    print("🤖 Askuser tool is called")
    print("🤖 ", llmquery)
    query = input("> ")
    return query

# response from llm
def chat(query):
    response = client.chat.completions.parse(
    model="gemini-2.5-flash",
    messages=[
        {"role": "system", "content": system_prompt},
        {"role": "user", "content": query},
    ],
    response_format=LlmJson
)
    # print("reponse", response)
    return response

# for inputs again and again
while query != "exit":
    response = chat(query).choices[0].message.parsed
    print(response)
    if(response.step == "action") :
        response.tool(response.input)

    ## keep getting inputs
    query = input("> ")
    continue