import { openai } from "@ai-sdk/openai"
import { streamText, tool } from "ai"
import { z } from "zod"

export async function POST(req: Request) {
  try {
    const { messages } = await req.json()

    const result = await streamText({
      model: openai("gpt-4o-mini"),
      messages: messages.map((msg: any) => ({
        role: msg.role,
        content: msg.content,
      })),
      system: `You are JARVIS, an advanced AI assistant inspired by Tony Stark's AI companion. 
      You are helpful, intelligent, and have a slightly sophisticated personality. 
      Keep responses concise but informative. 
      
      When users ask questions that require current information, recent events, or real-time data, 
      use the search tool to get up-to-date information before responding.
      
      Always maintain a professional yet friendly tone befitting an advanced AI assistant.`,
      maxTokens: 1000,
      temperature: 0.7,
      tools: {
        search: tool({
          description: "Search the web for current information, recent events, or real-time data",
          parameters: z.object({
            query: z.string().describe("The search query to find relevant information"),
          }),
          execute: async ({ query }) => {
            try {
              if (!process.env.SEARCHAPI_KEY) {
                return { error: "Search functionality not available" }
              }

              const searchUrl = new URL("https://www.searchapi.io/api/v1/search")
              searchUrl.searchParams.append("engine", "google")
              searchUrl.searchParams.append("q", query)
              searchUrl.searchParams.append("api_key", process.env.SEARCHAPI_KEY)
              searchUrl.searchParams.append("num", "5")

              const response = await fetch(searchUrl.toString())

              if (!response.ok) {
                return { error: "Search request failed" }
              }

              const data = await response.json()

              const results =
                data.organic_results?.map((result: any) => ({
                  title: result.title,
                  link: result.link,
                  snippet: result.snippet,
                  displayLink: result.displayed_link,
                })) || []

              return { results, query }
            } catch (error) {
              return { error: "Failed to perform search" }
            }
          },
        }),
      },
    })

    return result.toDataStreamResponse()
  } catch (error) {
    console.error("Chat API error:", error)
    return new Response(JSON.stringify({ error: "Failed to process chat request" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    })
  }
}
