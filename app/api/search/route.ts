export async function POST(req: Request) {
  try {
    const { query } = await req.json()

    if (!process.env.SEARCHAPI_KEY) {
      return new Response(JSON.stringify({ error: "SearchAPI key not configured" }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      })
    }

    const searchUrl = new URL("https://www.searchapi.io/api/v1/search")
    searchUrl.searchParams.append("engine", "google")
    searchUrl.searchParams.append("q", query)
    searchUrl.searchParams.append("api_key", process.env.SEARCHAPI_KEY)
    searchUrl.searchParams.append("num", "5")

    const response = await fetch(searchUrl.toString())

    if (!response.ok) {
      throw new Error(`SearchAPI request failed: ${response.status}`)
    }

    const data = await response.json()

    // Extract and format search results
    const results =
      data.organic_results?.map((result: any) => ({
        title: result.title,
        link: result.link,
        snippet: result.snippet,
        displayLink: result.displayed_link,
      })) || []

    return new Response(JSON.stringify({ results, query }), {
      headers: { "Content-Type": "application/json" },
    })
  } catch (error) {
    console.error("Search API error:", error)
    return new Response(JSON.stringify({ error: "Failed to perform search" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    })
  }
}
