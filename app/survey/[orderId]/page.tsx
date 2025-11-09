"use client"

import type React from "react"
import { useState, use } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Flame, Loader2 } from "lucide-react"

export default function SurveyPage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = use(params)
  const [transcript, setTranscript] = useState("")
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState("")

  if (!orderId) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-red-50 via-orange-50 to-red-100">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Invalid Link</CardTitle>
            <CardDescription>This feedback link is not valid</CardDescription>
          </CardHeader>
        </Card>
      </div>
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!transcript.trim()) {
      setError("Please share your thoughts about your experience")
      return
    }

    setLoading(true)
    setError("")

    try {
      // Call API to process feedback with AI
      const response = await fetch("/api/process-feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId,
          transcript: transcript.trim(),
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to submit feedback")
      }

      setSubmitted(true)
    } catch (err) {
      console.error("[v0] Feedback error:", err)
      setError(err instanceof Error ? err.message : "An unexpected error occurred")
    } finally {
      setLoading(false)
    }
  }

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-red-50 via-orange-50 to-red-100">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <div className="flex justify-center mb-4">
              <Flame className="h-16 w-16 text-red-600" />
            </div>
            <CardTitle className="text-2xl">Thank You!</CardTitle>
            <CardDescription className="text-base">
              Your feedback has been submitted and will help improve the restaurant
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-red-50 via-orange-50 to-red-100">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center gap-2 mb-2">
            <Flame className="h-8 w-8 text-red-600" />
            <CardTitle className="text-2xl">Share Your Hot Take</CardTitle>
          </div>
          <CardDescription>Tell us about your dining experience</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Conversation Input */}
            <div className="space-y-2">
              <label htmlFor="transcript" className="text-sm font-medium">
                Your Feedback *
              </label>
              <Textarea
                id="transcript"
                placeholder="Share your thoughts... What did you love? What could be improved? How was the service, food quality, atmosphere?"
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                disabled={loading}
                rows={6}
                className="resize-none"
              />
              <p className="text-xs text-muted-foreground">
                💡 Tip: Speak naturally about your experience - we'll use AI to create a helpful summary and review
              </p>
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <Button type="submit" disabled={loading} className="w-full bg-red-600 hover:bg-red-700">
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {loading ? "Processing..." : "Submit Feedback"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
