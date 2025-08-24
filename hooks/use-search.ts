"use client"

import { useState } from "react"

interface SearchResult {
  title: string
  link: string
  snippet: string
  displayLink: string
}

interface SearchResponse {
  results: SearchResult[]
  query: string
}

export function useSearch() {
  const [searchResults, setSearchResults] = useState<SearchResult[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [searchError, setSearchError] = useState<string | null>(null)
  const [lastQuery, setLastQuery] = useState<string>("")

  const performSearch = async (query: string): Promise<SearchResult[]> => {
    if (!query.trim()) return []

    setIsSearching(true)
    setSearchError(null)
    setLastQuery(query)

    try {
      const response = await fetch("/api/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query }),
      })

      if (!response.ok) {
        throw new Error("Search request failed")
      }

      const data: SearchResponse = await response.json()
      setSearchResults(data.results)
      return data.results
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Search failed"
      setSearchError(errorMessage)
      setSearchResults([])
      return []
    } finally {
      setIsSearching(false)
    }
  }

  const clearResults = () => {
    setSearchResults([])
    setSearchError(null)
    setLastQuery("")
  }

  return {
    searchResults,
    isSearching,
    searchError,
    lastQuery,
    performSearch,
    clearResults,
  }
}
