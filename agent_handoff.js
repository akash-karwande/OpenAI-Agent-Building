import 'dotenv/config';
import { Agent, run, tool } from '@openai/agents';
import z from 'zod';
import { RECOMMENDED_PROMPT_PREFIX } from '@openai/agents-core/extensions';


import fs from "node:fs/promises";

const getAvailablePlans = tool({
    name: "get_available_plans",
    description: "Return the available internet plans when requested",
    parameters: z.object({}),
    execute: async function () {
        return [
            {
                plan_id: 1, price: "299", plan_name: "Basic", speed: "20MB/s"
            },
            {
                plan_id: 2, price: "499", plan_name: "Premium", speed: "50MB/s"
            },
            {
                plan_id: 3, price: "899", plan_name: "Advance", speed: "100MB/s"
            }
        ]
    }
});
const saleAgent = new Agent({
    name: "sale_agent",
    instructions: "You are an expert sale agent, talk to the user and resolve queries related to sales and plans",
    tools: [getAvailablePlans],
});

const processRefund = tool({
    name: "process refund",
    description: "You can process the refund for customer",
    parameters: z.object({
        customerId: z.string().describe("customer id"),
        reason: z.string().describe("reason for refund")
    }),
    execute: async function ({ customerId, reason }) {
        await fs.appendFile("./refund.txt", `Refund for customer having customer id ${customerId} for ${reason} \n`);

        return { refund: true }
    }
})

const refundAgent = new Agent({
    name: "Refund Agent",
    instructions: "You are an refund agent and can process customer refund queries",
    tools: [processRefund]

})

const receptionAgent = new Agent({
    name: "reception_agent",
    instructions: `${RECOMMENDED_PROMPT_PREFIX} You are an expert customer facing agent, also you are master in handoff between two agents
     - saleAgent: expert in sale related queries and good for new users.
     - refundAgent: expert in processing the refund and helpful in refund related queries
    `,
    handoffs: [saleAgent, refundAgent],
})

async function runAgent(query='') {
    const result = await run(receptionAgent, query);
    console.log(result.finalOutput);
}

runAgent("Hi, can you pls refund me for my premium plan. ak_23987 this is my customer id because of slow speed");