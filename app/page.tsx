import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Flame, QrCode, BarChart3 } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-orange-50 to-red-100">
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Flame className="h-12 w-12 text-red-600" />
            <h1 className="text-5xl font-bold text-gray-900">Hot Takes</h1>
          </div>
          <p className="text-xl text-gray-600">Get real-time feedback from your customers</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          <Card className="hover:shadow-lg transition-shadow flex flex-col">
            <CardHeader className="flex-grow">
              <div className="flex items-center gap-2 mb-2">
                <Flame className="h-6 w-6 text-red-600" />
                <CardTitle>Setup Restaurant</CardTitle>
              </div>
              <CardDescription>Create your restaurant profile to get started</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <Link href="/restaurant/setup">
                <Button className="w-full bg-red-600 hover:bg-red-700 h-11">Get Started</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow flex flex-col">
            <CardHeader className="flex-grow">
              <div className="flex items-center gap-2 mb-2">
                <QrCode className="h-6 w-6 text-red-600" />
                <CardTitle>Generate QR Codes</CardTitle>
              </div>
              <CardDescription>Create feedback links for bills and orders</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <Link href="/bills">
                <Button className="w-full bg-red-600 hover:bg-red-700 h-11">Upload Bills</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow flex flex-col">
            <CardHeader className="flex-grow">
              <div className="flex items-center gap-2 mb-2">
                <BarChart3 className="h-6 w-6 text-red-600" />
                <CardTitle>View Analytics</CardTitle>
              </div>
              <CardDescription>Track feedback and ratings from customers</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <Link href="/dashboard">
                <Button className="w-full bg-red-600 hover:bg-red-700 h-11">View Dashboard</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
