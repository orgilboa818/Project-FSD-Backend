# Final Project: An End-to-End AI System

Dec 27, 2026 · @eliav

**Projects may be submitted individually or in groups of up to four students (no more!).**

Design, build, and deploy an AI system on a topic of your choice. The topic is open, but the system must demonstrate mastery of the course material: LLM integration, RAG, agents, MCP, A2A, evaluation, information security, and production deployment. The primary assessment focuses on engineering considerations: why you chose a solution, what alternatives you tested, and what your choice costs.

## Choosing a Topic

Choose a problem that interests you and has a clearly defined user. A topic is suitable if it includes all of the following:

- **Its own knowledge:** Documents or data that the model does not know and on which its answers must be based.
- **A multi-step task:** The next step depends on what was discovered in the previous step.
- **An action that changes something:** Saving, booking, sending, or updating, requiring the user's approval.
- **An independent subtask:** A component that it makes sense for a separate agent, running in a separate service, to handle.

Three illustrative examples follow. You may choose any topic.

| Topic | Knowledge | Agent task | Separate agent |
| --- | --- | --- | --- |
| Travel planning | Guides, opening hours, and reviews | Build an itinerary and save it | A budget agent that estimates the itinerary's cost and suggests alternatives |
| Product technical support | User manuals and previous incidents | Diagnose a problem, suggest a solution, and open a support ticket | A service agent that coordinates a technician's visit |
| Study assistant | Summaries, slides, and exams | Identify knowledge gaps and build a study plan | An examiner agent that creates questions and checks answers |

## What the System Must Include

These are the minimum requirements. How to implement each one is your decision, and you must justify it.

### LLM and RAG Integration

### Agents

- A primary agent with at least three tools, one of which performs a write operation with user approval.
- At least one additional agent.
- Groups of 3–4 students must implement a system with at least three agents, excluding A2A.

### MCP

- An MCP server you wrote yourselves that exposes at least two tools from the system.
- Your agent discovers the tools and invokes them through MCP.
- The same server also works with another MCP client you did not write, such as MCP Inspector or an AI assistant that supports MCP.

### A2A (For Groups of Three or Four Students)

- An additional agent runs as a separate service and publishes an Agent Card.
- The primary agent calls it through A2A and tracks the task until completion, including failure.
- Support for the `input-required` state or streaming progress updates.
- Validate the response returned by the separate agent, just as you would validate any external input.

### Information Security

- A one-page threat model, as an appendix to the decisions document: three threats relevant to your system, a defense against each, and a test demonstrating that the defense works.
- User authentication, as well as authentication when accessing the MCP server and the separate agent if they are accessible over the network.
- User identity and permissions come from code, never from the model.
- Each agent has access only to the tools and information necessary for its role.
- Protection against prompt injection originating from documents, tools, or another agent.

### Production

- The system runs at a public address using the college's VM.
- A health check for each service and searchable logs.
- One trace per request that spans all services and shows time, tokens, and cost.
- Rate limiting and budget controls, so that a single user cannot drain the model account.

### Technologies

- The primary backend must use Node.js, Express, and TypeScript, with an API documented in Swagger. The MCP server and separate agent may use a different language.
- The database, vector index, agent library, and hosting service are your choice.
- You may develop against Ollama and switch to an external model provider in the cloud. Model switching must be performed through configuration, not code. Do not use external agents.
- A simple user interface is sufficient; visual design is not assessed.
- Unit, integration, and API tests that run without a real model (mocks).
- Evaluate the system in different configurations.

## Engineering Considerations

### Decisions Document

Write a document of up to five pages, including an architecture diagram and five decisions. For each decision, explain the alternatives you considered, what you chose and why, the cost of that choice, and what would cause you to change it. The five decisions are:

1. **Degree of autonomy:** Where to use an agent, where to use a workflow, and where a single model call or ordinary code is sufficient.
2. **Information retrieval:** Chunking, search type, and whether reranking is necessary.
3. **System boundaries:** What moved to MCP, what remained an internal function, and why this particular agent was separated into an A2A service.
4. **The model:** Which model to use for each task, based on quality, time, and cost.
5. **Deployment:** Where each component runs, what happens when it fails, and what will break first if the number of users grows by a factor of 100.

Deciding not to use something is a valid answer, provided the decision is justified and the minimum requirements are satisfied.

### Measurement

Build an evaluation dataset of at least 20 cases, stored in Git and runnable with a single command. Include regular requests, edge cases, requests for which no answer exists, and prompt-injection attempts. Define success criteria for each case in advance and run each case three times.

Report the success rate, consistency (`pass^3`), retrieval quality, time, and cost per request.

Two of the five decisions must be supported by a measured comparison between two alternatives you implemented. For each comparison:

- A hypothesis, recorded in a commit before measurement.
- A results table comparing both alternatives under the same conditions.
- One interesting failure, with the portion of the trace showing where it began.
- A conclusion. A hypothesis that turns out to be wrong still receives full credit.

## Submission

Only one member of the pair submits a file containing:

1. Student names and ID numbers.
2. A link to a public GitHub repository, with a README that explains how to run the system.
3. A link to the running system, with a test user account.
4. The decisions document and measurement results.
5. A link to a video of up to five minutes showing a complete scenario and its trace.
6. MCP Inspector output from your MCP server, as a file in the repository: the tool list (`tools/list`) and one successful tool invocation (`tools/call`), including the commands you ran.

The system must remain operational until the end of the oral defenses.

## Oral Defense

Each member of the pair must understand the entire system, not just the part they wrote. During the defense, you will be asked to:

- Run a request you have not seen in advance and explain its trace.
- Defend one decision from the document against an alternative we propose.

A small system that works well and is well justified is preferable to a large system that works only partially. No additional credit will be awarded for the number of agents, tools, or screens.

**Note:** Many details have intentionally been left open. You must exercise judgment, decide what is missing, and justify your choices.
