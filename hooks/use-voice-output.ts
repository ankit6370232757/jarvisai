"use client"

import { useState, useRef, useCallback } from "react"

export function useVoiceOutput() {
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const currentAudioUrl = useRef<string | null>(null)

  const speak = useCallback(async (text: string, voiceId?: string) => {
    if (!text.trim()) return

    try {
      setIsLoading(true)
      setError(null)

      // Stop any currently playing audio
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current = null
      }

      // Clean up previous audio URL
      if (currentAudioUrl.current) {
        URL.revokeObjectURL(currentAudioUrl.current)
        currentAudioUrl.current = null
      }

      const response = await fetch("/api/voice", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text, voice_id: voiceId }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Voice synthesis failed")
      }

      const audioBlob = await response.blob()
      const audioUrl = URL.createObjectURL(audioBlob)
      currentAudioUrl.current = audioUrl

      const audio = new Audio(audioUrl)
      audioRef.current = audio

      audio.onloadstart = () => {
        setIsLoading(false)
        setIsSpeaking(true)
      }

      audio.onended = () => {
        setIsSpeaking(false)
        if (currentAudioUrl.current) {
          URL.revokeObjectURL(currentAudioUrl.current)
          currentAudioUrl.current = null
        }
      }

      audio.onerror = () => {
        setError("Failed to play audio")
        setIsSpeaking(false)
        setIsLoading(false)
        if (currentAudioUrl.current) {
          URL.revokeObjectURL(currentAudioUrl.current)
          currentAudioUrl.current = null
        }
      }

      await audio.play()
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Voice synthesis failed"
      setError(errorMessage)
      setIsSpeaking(false)
      setIsLoading(false)
    }
  }, [])

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current = null
    }
    if (currentAudioUrl.current) {
      URL.revokeObjectURL(currentAudioUrl.current)
      currentAudioUrl.current = null
    }
    setIsSpeaking(false)
    setIsLoading(false)
  }, [])

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  return {
    speak,
    stop,
    isSpeaking,
    isLoading,
    error,
    clearError,
  }
}
