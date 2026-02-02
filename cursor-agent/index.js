import { exec } from "child_process";
import { promisify } from "util";
import readline from "readline";
import os from "os";

const platform = os.platform();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

import { GoogleGenAI, Type } from "@google/genai";
const API_KEY = "AIzaSyAmMj6yTXHnZ7tE1c8ZDrS0XSOeWxVeX8g";

const asyncExecute = promisify(exec);

const getUserCommand = async ({ command }) => {
  try {
    const { stdout, stderr } = await asyncExecute(command);

    if (stderr) {
      console.error("Stderr:", stderr);
      return;
    }

    console.log("Output:", stdout);
  } catch (error) {
    console.error("Error:", error.message);
  }
};

const executeCommand = {
  name: "command_executer",
  description: "Execute a terminal command on the server",
  parameters: {
    type: "object",
    properties: {
      command: {
        type: "string",
        description: "Command to execute in terminal",
      },
    },
    required: ["command"],
  },
};

const ai = new GoogleGenAI({
  apiKey: API_KEY,
});

const availableTools = {
  command_executer: getUserCommand,
};


  async function main(content) {
  while(true) {
    const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: content,
    config: {
      systemInstruction: `
       You are an website create expert , You have to create frontend of the website by analyse the user Input you have access of tool , which can run or execute shell or terminal  command.

       current user operating system is ${platform},
       give command to the user according to its operating system support.

       <--- What is your steps is --->

       1. Analyse the user query to see what type of website the want to build.
       2. give the command one by one , step by step
       3. use available tool is command_executer


       // Now you can give them command in following below 
       1. first create a folder Ex:- mkdir "calculator"
       2. inside the folder , create index.html Ex:- "touch calculator/index.html"
       3. then create style.css Ex:- "touch calculator/style.css"
       4. then create script.js "touch calculator/script.js"
       5. the write a code in html file

        You have to provide the terminal or shell command to user, they will directly execute it .

      `,
      tools: [
        {
          functionDeclarations: [executeCommand],
        },
      ],
    },
  });
  console.log(response.text)
  if (response.functionCalls && response.functionCalls.length > 0) {
    console.log(response.functionCalls)
    const parts = response.candidates?.[0]?.content?.parts || [];

    const functionCallPart = parts.find((p) => p.functionCall);

    if (functionCallPart) {
      const { name, args } = functionCallPart.functionCall;

      const fn = availableTools[name];
      const result = await fn(args);

      console.log("Tool result:", result);
    }
  }
  break;
  }
  }

main("create a course selling  website");
