import 'dotenv/config';
import {Agent, run, InputGuardrailTripwireTriggered} from '@openai/agents';



const mathAgent = new Agent({
    name: "math_agent",
    instructions: "You are an expert math agent, help users to solve the math equations"
});


async function runAgent(query = '') {
    try {
        const result = await run(mathAgent, query);
        console.log(result.finalOutput);
    } catch (error) {
        if(error instanceof InputGuardrailTripwireTriggered) {
            console.log(error.message);
        }
    }
}

runAgent("slove 2+2 = ?")