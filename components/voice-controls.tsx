"use client"

import { Button } from "@/components/ui/button"
import { Volume2, VolumeX, Loader2 } from "lucide-react"

interface VoiceControlsProps {
  isSpeaking: boolean
  isLoading: boolean
  onStop: () => void
  disabled?: boolean
}

export function VoiceControls({ isSpeaking, isLoading, onStop, disabled }: VoiceControlsProps) {
  if (isLoading) {
    return (
      <Button variant="outline" size="sm" disabled className="bg-transparent">
        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
        Generating...
      </Button>
    )
  }

  if (isSpeaking) {
    return (
      <Button variant="outline" size="sm" onClick={onStop} className="bg-transparent text-accent hover:text-accent">
        <VolumeX className="w-4 h-4 mr-2" />
        Stop Voice
      </Button>
    )
  }

  return (
    <Button variant="outline" size="sm" disabled={disabled} className="bg-transparent opacity-50">
      <Volume2 className="w-4 h-4 mr-2" />
      Voice Ready
    </Button>
  )
}
