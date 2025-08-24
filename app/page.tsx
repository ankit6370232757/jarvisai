"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Mic, MicOff, Send, Zap, AlertCircle, Trash2, Loader2 } from "lucide-react"
import { useSpeechRecognition } from "@/hooks/use-speech-recognition"
import { useJarvisChat } from "@/hooks/use-chat"
import { useSearch } from "@/hooks/use-search"
import { useVoiceOutput } from "@/hooks/use-voice-output"
import { SearchResults } from "@/components/search-results"
import { VoiceControls } from "@/components/voice-controls"

export default function JarvisInterface() {
  const {
    transcript,
    isListening,
    isSupported,
    startListening,
    stopListening,
    resetTranscript,
    error: speechError,
  } = useSpeechRecognition()

  const { messages, sendMessage, isLoading, error: chatError, clearChat, setInput, input } = useJarvisChat()

  const { searchResults, isSearching, searchError, lastQuery, performSearch, clearResults } = useSearch()

  const {
    speak,
    stop: stopVoice,
    isSpeaking,
    isLoading: voiceLoading,
    error: voiceError,
    clearError: clearVoiceError,
  } = useVoiceOutput()

  const [wakeWordDetected, setWakeWordDetected] = useState(false)
  const [message, setMessage] = useState("")

  useEffect(() => {
    const handleJarvisSpeak = (event: CustomEvent) => {
      speak(event.detail.text)
    }

    window.addEventListener("jarvis-speak", handleJarvisSpeak as EventListener)
    return () => {
      window.removeEventListener("jarvis-speak", handleJarvisSpeak as EventListener)
    }
  }, [speak])

  useEffect(() => {
    if (transcript) {
      setMessage(transcript)
      setInput(transcript)
    }
  }, [transcript, setInput])

  useEffect(() => {
    setInput(message)
  }, [message, setInput])

  const toggleListening = () => {
    if (isListening) {
      stopListening()
    } else {
      resetTranscript()
      setMessage("")
      startListening()
    }
  }

  const handleSendMessage = async () => {
    if (message.trim()) {
      // Stop any current voice output when sending a new message
      if (isSpeaking) {
        stopVoice()
      }
      await sendMessage(message)
      setMessage("")
      resetTranscript()
      // Stop listening after sending message
      if (isListening) {
        stopListening()
      }
    }
  }

  const handleClearAll = () => {
    clearChat()
    clearResults()
    stopVoice()
    clearVoiceError()
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border/50 p-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary glow-effect flex items-center justify-center">
              <Zap className="w-4 h-4 text-primary-foreground" />
            </div>
            <h1 className="text-2xl font-bold text-foreground">JARVIS</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className={`w-3 h-3 rounded-full ${wakeWordDetected ? "bg-accent glow-effect" : "bg-muted"}`} />
            <span className="text-sm text-muted-foreground">
              {wakeWordDetected ? "Wake Word Active" : "Standby Mode"}
            </span>
            <VoiceControls
              isSpeaking={isSpeaking}
              isLoading={voiceLoading}
              onStop={stopVoice}
              disabled={!process.env.NEXT_PUBLIC_ELEVENLABS_ENABLED}
            />
            <Button
              variant="outline"
              size="sm"
              onClick={handleClearAll}
              className="text-muted-foreground hover:text-foreground bg-transparent"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Clear
            </Button>
          </div>
        </div>
      </header>

      {/* Main Interface */}
      <main className="flex-1 max-w-4xl mx-auto w-full p-4 flex flex-col gap-6">
        <Card className="holographic-border p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div
                  className={`w-12 h-12 rounded-full border-2 border-primary flex items-center justify-center ${isListening ? "glow-effect" : ""}`}
                >
                  {isListening ? (
                    <div className="w-6 h-6 bg-accent rounded-full pulse-ring" />
                  ) : (
                    <Mic className="w-6 h-6 text-primary" />
                  )}
                </div>
                {isListening && (
                  <div className="absolute inset-0 w-12 h-12 rounded-full border-2 border-accent pulse-ring" />
                )}
              </div>
              <div>
                <p className="font-semibold text-foreground">Voice Interface</p>
                <p className="text-sm text-muted-foreground">
                  {isListening ? "Listening..." : isSupported ? "Ready for voice input" : "Voice input not supported"}
                </p>
                {transcript && <p className="text-xs text-accent mt-1 max-w-md truncate">"{transcript}"</p>}
                {isSpeaking && <p className="text-xs text-accent mt-1">JARVIS is speaking...</p>}
              </div>
            </div>
            <div className="flex items-center gap-2">
              {(speechError || chatError || searchError || voiceError) && (
                <div className="flex items-center gap-1 text-destructive">
                  <AlertCircle className="w-4 h-4" />
                  <span className="text-xs">Error</span>
                </div>
              )}
              <Button
                onClick={toggleListening}
                variant={isListening ? "destructive" : "default"}
                className="glow-effect"
                disabled={!isSupported || isLoading}
              >
                {isListening ? <MicOff className="w-4 h-4 mr-2" /> : <Mic className="w-4 h-4 mr-2" />}
                {isListening ? "Stop" : "Listen"}
              </Button>
            </div>
          </div>
          {(speechError || chatError || searchError || voiceError) && (
            <div className="mt-3 p-2 bg-destructive/10 border border-destructive/20 rounded text-sm text-destructive">
              {speechError || chatError || searchError || voiceError}
            </div>
          )}
        </Card>

        {/* Chat Interface */}
        <Card className="flex-1 holographic-border p-4 flex flex-col">
          <div className="flex-1 space-y-4 mb-4 max-h-96 overflow-y-auto">
            {messages.map((msg, index) => (
              <div key={msg.id || index} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                    msg.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-card border border-border text-card-foreground"
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                  <p className="text-xs opacity-70 mt-1">{new Date().toLocaleTimeString()}</p>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-card border border-border text-card-foreground px-4 py-2 rounded-lg flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-sm">JARVIS is thinking...</span>
                </div>
              </div>
            )}
          </div>

          {/* Input Area */}
          <div className="flex gap-2">
            <Input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={isListening ? "Listening..." : "Type your message or use voice input..."}
              className="flex-1 bg-input border-border focus:ring-2 focus:ring-ring"
              onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
              disabled={isListening || isLoading}
            />
            <Button onClick={handleSendMessage} className="glow-effect" disabled={!message.trim() || isLoading}>
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </Button>
          </div>
        </Card>

        {/* Search Results Panel */}
        <SearchResults results={searchResults} query={lastQuery} isSearching={isSearching} error={searchError} />
      </main>
    </div>
  )
}
