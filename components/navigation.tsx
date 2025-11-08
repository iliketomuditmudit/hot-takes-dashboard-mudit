"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Flame, Home, QrCode, BarChart3, Settings } from "lucide-react"
import { cn } from "@/lib/utils"

export function Navigation() {
  const pathname = usePathname()

  // Hide navigation on survey pages (customer-facing)
  if (pathname.startsWith("/survey") || pathname.startsWith("/setup-db")) {
    return null
  }

  const navItems = [
    { href: "/", label: "Home", icon: Home },
    { href: "/bills", label: "Orders", icon: QrCode },
    { href: "/dashboard", label: "Dashboard", icon: BarChart3 },
    { href: "/restaurant/setup", label: "Setup", icon: Settings },
  ]

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-white/80 backdrop-blur-sm">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 font-bold text-lg">
            <Flame className="h-6 w-6 text-red-600" />
            <span className="hidden sm:inline">Hot Takes</span>
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center gap-1 sm:gap-2">
            {navItems.map((item) => {
              const isActive = pathname === item.href
              const Icon = item.icon

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                    isActive ? "bg-red-100 text-red-700" : "text-gray-600 hover:bg-gray-100 hover:text-gray-900",
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span className="hidden sm:inline">{item.label}</span>
                </Link>
              )
            })}
          </div>
        </div>
      </div>
    </nav>
  )
}
