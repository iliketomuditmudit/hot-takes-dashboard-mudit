"use client"

import { Input } from "@/components/ui/input"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, Copy, CheckCircle2, Upload } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import QRCodeComponent from "@/components/qr-code"

interface Order {
  id: string
  food_items: string[]
  alcohol_items: string[]
  created_at: string
}

interface Restaurant {
  id: string
  name: string
}

export default function BillsPage() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([])
  const [selectedRestaurantId, setSelectedRestaurantId] = useState<string>("")
  const [billFile, setBillFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [orders, setOrders] = useState<Order[]>([])
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    loadRestaurants()
  }, [])

  useEffect(() => {
    if (selectedRestaurantId) {
      loadOrders(selectedRestaurantId)
    }
  }, [selectedRestaurantId])

  const loadRestaurants = async () => {
    try {
      const supabase = createClient()
      const { data, error: fetchError } = await supabase
        .from("restaurants")
        .select("id, name")
        .order("created_at", { ascending: false })

      if (fetchError) {
        console.error("[v0] Load restaurants error:", fetchError)
        setError("Failed to load restaurants")
        return
      }

      setRestaurants(data || [])

      // Auto-select first restaurant or from localStorage
      const storedId = localStorage.getItem("restaurantId")
      if (storedId && data?.some((r) => r.id === storedId)) {
        setSelectedRestaurantId(storedId)
      } else if (data && data.length > 0) {
        setSelectedRestaurantId(data[0].id)
      }
    } catch (err) {
      console.error("[v0] Load restaurants error:", err)
      setError("Failed to load restaurants")
    }
  }

  const loadOrders = async (restId: string) => {
    try {
      const supabase = createClient()
      const { data, error: fetchError } = await supabase
        .from("orders")
        .select("*")
        .eq("restaurant_id", restId)
        .order("created_at", { ascending: false })

      if (fetchError) {
        console.error("[v0] Load orders error:", fetchError)
        return
      }

      setOrders(data || [])
    } catch (err) {
      console.error("[v0] Load orders error:", err)
    }
  }

  const handlePdfUpload = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!billFile) {
      setError("Please select a PDF or image file")
      return
    }

    if (!selectedRestaurantId) {
      setError("Please select a restaurant")
      return
    }

    setUploading(true)
    setError("")

    try {
      // Upload file and parse it
      const formData = new FormData()
      formData.append("file", billFile)
      formData.append("restaurantId", selectedRestaurantId)

      const response = await fetch("/api/parse-bill", {
        method: "POST",
        body: formData,
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to parse file")
      }

      const result = await response.json()

      // Reload orders to show the new one
      await loadOrders(selectedRestaurantId)

      // Clear form
      setBillFile(null)
      const fileInput = document.getElementById("bill-upload") as HTMLInputElement
      if (fileInput) fileInput.value = ""
    } catch (err) {
      console.error("[v0] File upload error:", err)
      setError(err instanceof Error ? err.message : "Failed to upload and parse file")
    } finally {
      setUploading(false)
    }
  }

  const copyToClipboard = (orderId: string) => {
    const url = `https://v0-hot-takes-app.vercel.app/feedback/${orderId}`
    navigator.clipboard.writeText(url)
    setCopiedId(orderId)
    setTimeout(() => setCopiedId(null), 2000)
  }

  if (restaurants.length === 0 && !loading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-red-50 via-orange-50 to-red-100">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>No Restaurant Found</CardTitle>
            <CardDescription>Please set up your restaurant first</CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={() => (window.location.href = "/restaurant/setup")}
              className="w-full bg-red-600 hover:bg-red-700"
            >
              Setup Restaurant
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-4 md:p-8 bg-gradient-to-br from-red-50 via-orange-50 to-red-100">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Create Order Form */}
        <Card>
          <CardHeader>
            <CardTitle>Upload Bill</CardTitle>
            <CardDescription>Upload a bill (PDF or image) to extract items and generate QR code</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePdfUpload} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="restaurant">Restaurant *</Label>
                <Select value={selectedRestaurantId} onValueChange={setSelectedRestaurantId}>
                  <SelectTrigger id="restaurant">
                    <SelectValue placeholder="Select a restaurant" />
                  </SelectTrigger>
                  <SelectContent>
                    {restaurants.map((restaurant) => (
                      <SelectItem key={restaurant.id} value={restaurant.id}>
                        {restaurant.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="bill-upload">Bill (PDF or Image) *</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="bill-upload"
                    type="file"
                    accept=".pdf,image/jpeg,image/jpg,image/png"
                    onChange={(e) => setBillFile(e.target.files?.[0] || null)}
                    disabled={uploading}
                    className="cursor-pointer"
                  />
                </div>
                {billFile && <p className="text-sm text-muted-foreground">Selected: {billFile.name}</p>}
              </div>

              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button
                type="submit"
                disabled={uploading || !billFile || !selectedRestaurantId}
                className="w-full bg-red-600 hover:bg-red-700"
              >
                {uploading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                <Upload className="mr-2 h-4 w-4" />
                {uploading ? "Processing..." : "Upload & Generate QR Code"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Orders List */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
            <CardDescription>Your generated feedback QR codes</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 max-h-[500px] overflow-y-auto">
              {orders.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">No orders yet. Upload your first bill!</p>
              ) : (
                orders.map((order) => (
                  <Card key={order.id} className="border-2">
                    <CardContent className="pt-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 space-y-2">
                          <p className="font-semibold text-sm text-muted-foreground">
                            {new Date(order.created_at).toLocaleString()}
                          </p>
                          {order.food_items.length > 0 && (
                            <div>
                              <p className="text-sm font-medium">Food Items:</p>
                              <ul className="text-sm text-muted-foreground list-disc list-inside">
                                {order.food_items.map((item, idx) => (
                                  <li key={idx}>{item}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {order.alcohol_items.length > 0 && (
                            <div>
                              <p className="text-sm font-medium">Alcohol Items:</p>
                              <ul className="text-sm text-muted-foreground list-disc list-inside">
                                {order.alcohol_items.map((item, idx) => (
                                  <li key={idx}>{item}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                        <div className="flex flex-col items-center gap-2">
                          <QRCodeComponent
                            value={`https://v0-hot-takes-app.vercel.app/feedback/${order.id}`}
                            size={160}
                          />
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => copyToClipboard(order.id)}
                            className="text-xs"
                          >
                            {copiedId === order.id ? (
                              <>
                                <CheckCircle2 className="mr-1 h-3 w-3" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="mr-1 h-3 w-3" />
                                Copy Link
                              </>
                            )}
                          </Button>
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
