"use client"

import type React from "react"

import { useState } from "react"
import { useChat } from "@ai-sdk/react"

interface Message {
  role: "user" | "assistant"
  content: string
  timestamp: Date
}

export function useJarvisChat() {
  const [isThinking, setIsThinking] = useState(false)

  const {
    messages,
    input,
    handleInputChange,
    handleSubmit,
    isLoading,
    error,
    setMessages,
    setInput: originalSetInput,
  } = useChat({
    api: "/api/chat",
    initialMessages: [
      {
        id: "1",
        role: "assistant",
        content: "JARVIS online. How may I assist you today?",
      },
    ],
    onResponse: () => {
      setIsThinking(false)
    },
    onFinish: (message) => {
      setIsThinking(false)
      // Trigger voice output for assistant messages
      if (message.role === "assistant" && typeof window !== "undefined") {
        const event = new CustomEvent("jarvis-speak", { detail: { text: message.content } })
        window.dispatchEvent(event)
      }
    },
  })

  const setInput = (value: string) => {
    if (originalSetInput) {
      originalSetInput(value)
    }
  }

  const sendMessage = async (message: string) => {
    if (!message.trim()) return

    setIsThinking(true)
    setInput(message)

    try {
      if (handleSubmit && typeof handleSubmit === "function") {
        // Create a synthetic event to trigger the chat
        const syntheticEvent = {
          preventDefault: () => {},
          target: { value: message },
        } as React.FormEvent<HTMLFormElement>

        await handleSubmit(syntheticEvent)
      } else {
        // Fallback: make direct API call if handleSubmit is not available
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message }),
        })

        if (!response.ok) {
          throw new Error("Failed to send message")
        }
      }
    } catch (error) {
      console.error("[v0] Error sending message:", error)
      setIsThinking(false)
    }

    setInput("")
  }

  const clearChat = () => {
    setMessages([
      {
        id: "1",
        role: "assistant",
        content: "JARVIS online. How may I assist you today?",
      },
    ])
  }

  return {
    messages: messages.map((msg) => ({
      ...msg,
      timestamp: new Date(),
    })),
    input,
    handleInputChange,
    sendMessage,
    isLoading: isLoading || isThinking,
    error,
    clearChat,
    setInput,
  }
}
