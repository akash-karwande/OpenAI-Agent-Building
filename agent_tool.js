import 'dotenv/config';
import { Agent, run, tool } from "@openai/agents";
import z from 'zod';
import axios from 'axios';

const weatherResultSchema = z.object({
    city: z.string().describe("Name of the city"),
    temp_c: z.number().describe("temparature in degree celcius"),
    condition: z.string().optional().describe("condition of the weather")
})
const getWeather = tool({
    name: "get_weather",
    description: "Return the currnt weather information for given city",
    parameters: z.object({
        city: z.string().describe("Name of the city")
    }),
    execute: async function({city}) {
        console.log("weather tool for", city);
        const url = `https://wttr.in/${city.toLowerCase()}?format=%C+%t`;
        const res = await axios.get(url, {responseType: "text"})
        return `Current weather of ${city} is ${res.data}`
    }
});

const sendEmailTool = tool({
    name: 'sent_email',
    description: "This can be used to send the emails",
    parameters: z.object({
        toEmail: z.string().describe("to email id"),
        subject: z.string().describe("mail subject"),
        body: z.string().describe("mail body")
    }),

    execute: async function ({toEmail, subject, body}) {

    }
})

const weatherAgent = new Agent({
    name: "Weather Agent",
    instructions: `You are an expert agent, which can provide weather information for given city by user`,

    tools: [getWeather, sendEmailTool],
    outputType: weatherResultSchema

});

async function main(query ='') {
    const result = await run(weatherAgent, query);
    console.log(result.finalOutput);
}
main("what is the weather details of Pune, Mumbai and delhi");