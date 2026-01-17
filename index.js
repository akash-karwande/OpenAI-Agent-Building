import "dotenv/config";
import { Agent, run } from "@openai/agents";

const helloAgent = new Agent({
    name: "Hello Agent",
    instructions: `You are an AI agent that always says hello world with username`
});

const result = await run(helloAgent, "Hi, I'm Akash");
console.log(result.finalOutput);