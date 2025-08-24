import { Card } from "@/components/ui/card"
import { ExternalLink, Search } from "lucide-react"

interface SearchResult {
  title: string
  link: string
  snippet: string
  displayLink: string
}

interface SearchResultsProps {
  results: SearchResult[]
  query: string
  isSearching: boolean
  error: string | null
}

export function SearchResults({ results, query, isSearching, error }: SearchResultsProps) {
  if (isSearching) {
    return (
      <Card className="holographic-border p-4">
        <div className="flex items-center gap-2 mb-3">
          <Search className="w-5 h-5 text-primary animate-pulse" />
          <h3 className="font-semibold text-foreground">Searching...</h3>
        </div>
        <div className="text-center text-muted-foreground py-8">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2" />
          <p>Searching the web for: "{query}"</p>
        </div>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="holographic-border p-4">
        <div className="flex items-center gap-2 mb-3">
          <Search className="w-5 h-5 text-destructive" />
          <h3 className="font-semibold text-foreground">Search Error</h3>
        </div>
        <div className="text-center text-destructive py-4">
          <p>{error}</p>
        </div>
      </Card>
    )
  }

  if (results.length === 0) {
    return (
      <Card className="holographic-border p-4">
        <div className="flex items-center gap-2 mb-3">
          <Search className="w-5 h-5 text-primary" />
          <h3 className="font-semibold text-foreground">Search Results</h3>
        </div>
        <div className="text-center text-muted-foreground py-8">
          <p>Search results will appear here when JARVIS performs web searches</p>
        </div>
      </Card>
    )
  }

  return (
    <Card className="holographic-border p-4">
      <div className="flex items-center gap-2 mb-3">
        <Search className="w-5 h-5 text-primary" />
        <h3 className="font-semibold text-foreground">Search Results</h3>
        {query && <span className="text-sm text-muted-foreground">for "{query}"</span>}
      </div>
      <div className="space-y-3">
        {results.map((result, index) => (
          <div key={index} className="border border-border/50 rounded-lg p-3 hover:border-primary/50 transition-colors">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-foreground text-sm mb-1 line-clamp-2">{result.title}</h4>
                <p className="text-xs text-accent mb-2">{result.displayLink}</p>
                <p className="text-sm text-muted-foreground line-clamp-2">{result.snippet}</p>
              </div>
              <a
                href={result.link}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-shrink-0 p-1 text-primary hover:text-accent transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </Card>
  )
}
