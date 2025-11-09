"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Flame, Clock, ArrowLeft, MessageSquare, FileText, Star } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

interface FeedbackDetail {
  id: string
  transcript: string
  summary: string
  generated_review: string
  categories: string[]
  created_at: string
  order: {
    id: string
    food_items: string[]
    alcohol_items: string[]
    created_at: string
  }
}

export default async function FeedbackDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  return <FeedbackDetailContent id={id} />
}

function FeedbackDetailContent({ id }: { id: string }) {
  const router = useRouter()
  const [feedback, setFeedback] = useState<FeedbackDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    loadFeedbackDetail()
  }, [id])

  const loadFeedbackDetail = async () => {
    try {
      const supabase = createClient()

      const { data, error: fetchError } = await supabase
        .from("feedback")
        .select(`
          id,
          transcript,
          summary,
          generated_review,
          categories,
          created_at,
          order:orders!inner(
            id,
            food_items,
            alcohol_items,
            created_at
          )
        `)
        .eq("id", id)
        .single()

      if (fetchError) {
        console.error("[v0] Load feedback detail error:", fetchError)
        setError("Failed to load feedback")
        return
      }

      setFeedback(data)
    } catch (err) {
      console.error("[v0] Feedback detail error:", err)
      setError("An unexpected error occurred")
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 via-orange-50 to-red-100">
        <Flame className="h-12 w-12 text-red-600 animate-pulse" />
      </div>
    )
  }

  if (error || !feedback) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-red-50 via-orange-50 to-red-100">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Feedback Not Found</CardTitle>
            <CardDescription>Unable to load feedback details</CardDescription>
          </CardHeader>
          <CardContent>
            <Alert variant="destructive">
              <AlertDescription>{error || "Feedback not found"}</AlertDescription>
            </Alert>
            <Button onClick={() => router.push("/dashboard")} className="w-full mt-4">
              Back to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-4 md:p-8 bg-gradient-to-br from-red-50 via-orange-50 to-red-100">
      <div className="max-w-4xl mx-auto space-y-4">
        <Button variant="ghost" onClick={() => router.push("/dashboard")} className="mb-2">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>

        {/* Header */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Feedback Details</CardTitle>
                <CardDescription className="flex items-center gap-2 mt-1">
                  <Clock className="h-3 w-3" />
                  {new Date(feedback.created_at).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Order Items */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Order Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {feedback.order.food_items.length > 0 && (
              <div>
                <p className="text-sm font-medium mb-1">Food Items</p>
                <div className="flex flex-wrap gap-2">
                  {feedback.order.food_items.map((item, idx) => (
                    <Badge key={idx} variant="outline">
                      {item}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            {feedback.order.alcohol_items.length > 0 && (
              <div>
                <p className="text-sm font-medium mb-1">Drinks</p>
                <div className="flex flex-wrap gap-2">
                  {feedback.order.alcohol_items.map((item, idx) => (
                    <Badge key={idx} variant="outline">
                      {item}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Categories */}
        {feedback.categories && feedback.categories.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Categories</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {feedback.categories.map((category, idx) => (
                  <Badge key={idx} variant="secondary">
                    {category}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* AI Summary */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-red-600" />
              <CardTitle className="text-base">AI Summary</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-700 leading-relaxed">{feedback.summary}</p>
          </CardContent>
        </Card>

        {/* Generated Review */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Star className="h-5 w-5 text-red-600" />
              <CardTitle className="text-base">Generated Google Maps Review</CardTitle>
            </div>
            <CardDescription>Polished review text for the customer</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-700 leading-relaxed italic">&ldquo;{feedback.generated_review}&rdquo;</p>
          </CardContent>
        </Card>

        {/* Full Transcript */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-red-600" />
              <CardTitle className="text-base">Full Transcript</CardTitle>
            </div>
            <CardDescription>Original customer feedback</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{feedback.transcript}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
