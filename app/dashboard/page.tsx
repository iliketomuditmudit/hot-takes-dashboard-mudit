"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Flame, MessageSquare, Clock, ArrowRight } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

interface FeedbackData {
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
    restaurant_id: string
  }
}

interface Restaurant {
  id: string
  name: string
}

interface Stats {
  totalFeedback: number
  recentFeedback: FeedbackData[]
}

export default function DashboardPage() {
  const router = useRouter()
  const [restaurantId, setRestaurantId] = useState<string | null>(null)
  const [restaurants, setRestaurants] = useState<Restaurant[]>([])
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    loadRestaurants()
  }, [])

  const loadRestaurants = async () => {
    try {
      const supabase = createClient()

      const { data, error: restaurantsError } = await supabase.from("restaurants").select("id, name").order("name")

      if (restaurantsError) {
        console.error("[v0] Load restaurants error:", restaurantsError)
        setError("Failed to load restaurants")
        setLoading(false)
        return
      }

      setRestaurants(data || [])

      const storedId = localStorage.getItem("restaurantId")
      const defaultId = storedId || (data && data.length > 0 ? data[0].id : null)

      if (defaultId) {
        setRestaurantId(defaultId)
        loadDashboardData(defaultId)
      } else {
        setError("No restaurants found. Please set up a restaurant first.")
        setLoading(false)
      }
    } catch (err) {
      console.error("[v0] Load restaurants error:", err)
      setError("An unexpected error occurred")
      setLoading(false)
    }
  }

  const handleRestaurantChange = (newRestaurantId: string) => {
    setRestaurantId(newRestaurantId)
    localStorage.setItem("restaurantId", newRestaurantId)
    setLoading(true)
    loadDashboardData(newRestaurantId)
  }

  const loadDashboardData = async (restId: string) => {
    try {
      const supabase = createClient()

      const { data: feedbackData, error: feedbackError } = await supabase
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
            created_at,
            restaurant_id
          )
        `)
        .eq("order.restaurant_id", restId)
        .order("created_at", { ascending: false })

      if (feedbackError) {
        console.error("[v0] Load feedback error:", feedbackError)
        setError("Failed to load dashboard data")
        return
      }

      setStats({
        totalFeedback: feedbackData?.length || 0,
        recentFeedback: feedbackData || [],
      })
    } catch (err) {
      console.error("[v0] Dashboard error:", err)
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

  if ((!restaurantId && restaurants.length === 0) || error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-red-50 via-orange-50 to-red-100">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>No Restaurant Found</CardTitle>
            <CardDescription>Please set up your restaurant first</CardDescription>
          </CardHeader>
          <CardContent>
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-4 md:p-8 bg-gradient-to-br from-red-50 via-orange-50 to-red-100">
      <div className="max-w-7xl mx-auto space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Select Restaurant</CardTitle>
          </CardHeader>
          <CardContent>
            <Select value={restaurantId || undefined} onValueChange={handleRestaurantChange}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Choose a restaurant" />
              </SelectTrigger>
              <SelectContent>
                {restaurants.map((restaurant) => (
                  <SelectItem key={restaurant.id} value={restaurant.id}>
                    {restaurant.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {/* Stats Card */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Feedback</CardTitle>
              <MessageSquare className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats?.totalFeedback || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">All time responses</p>
          </CardContent>
        </Card>

        {/* Recent Feedback */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Feedback</CardTitle>
            <CardDescription>Latest customer insights</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {!stats?.recentFeedback || stats.recentFeedback.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">
                  No feedback yet. Share your QR codes with customers!
                </p>
              ) : (
                stats.recentFeedback.map((feedback) => (
                  <Card
                    key={feedback.id}
                    className="border-2 hover:border-red-200 transition-colors cursor-pointer"
                    onClick={() => router.push(`/feedback/${feedback.id}`)}
                  >
                    <CardContent className="pt-4">
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            {new Date(feedback.created_at).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </div>
                          <ArrowRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                        </div>

                        <div>
                          <p className="text-sm font-medium mb-1">Summary</p>
                          <p className="text-sm text-gray-700 line-clamp-2">{feedback.summary}</p>
                        </div>

                        {feedback.categories && feedback.categories.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {feedback.categories.map((category, idx) => (
                              <Badge key={idx} variant="secondary" className="text-xs">
                                {category}
                              </Badge>
                            ))}
                          </div>
                        )}

                        <div className="space-y-1 text-xs text-muted-foreground border-t pt-2">
                          {feedback.order.food_items.length > 0 && (
                            <div>
                              <span className="font-medium">Food:</span> {feedback.order.food_items.join(", ")}
                            </div>
                          )}
                          {feedback.order.alcohol_items.length > 0 && (
                            <div>
                              <span className="font-medium">Drinks:</span> {feedback.order.alcohol_items.join(", ")}
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
