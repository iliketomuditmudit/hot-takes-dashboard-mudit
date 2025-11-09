"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Flame, Loader2 } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

export default function RestaurantSetupPage() {
  const [restaurantName, setRestaurantName] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!restaurantName.trim()) {
      setError("Please enter a restaurant name")
      return
    }

    setLoading(true)
    setError("")

    try {
      const supabase = createClient()

      const { data, error: insertError } = await supabase
        .from("restaurants")
        .insert([{ name: restaurantName.trim() }])
        .select()
        .single()

      if (insertError) {
        console.error("[v0] Insert error:", insertError)
        setError("Failed to create restaurant. Please try again.")
        return
      }

      // Store restaurant ID in localStorage for later use
      if (data) {
        localStorage.setItem("restaurantId", data.id)
        router.push("/bills")
      }
    } catch (err) {
      console.error("[v0] Setup error:", err)
      setError("An unexpected error occurred")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-red-50 via-orange-50 to-red-100">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center gap-2 mb-2">
            <Flame className="h-8 w-8 text-red-600" />
            <CardTitle className="text-2xl">Setup Your Restaurant</CardTitle>
          </div>
          <CardDescription>Enter your restaurant details to get started</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="restaurant-name">Restaurant Name</Label>
              <Input
                id="restaurant-name"
                placeholder="e.g., Spicy Dragon Restaurant"
                value={restaurantName}
                onChange={(e) => setRestaurantName(e.target.value)}
                disabled={loading}
              />
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <Button type="submit" disabled={loading} className="w-full bg-red-600 hover:bg-red-700">
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {loading ? "Creating..." : "Create Restaurant"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
