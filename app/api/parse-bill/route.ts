import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { generateObject } from "ai"
import { openai } from "@ai-sdk/openai"
import { z } from "zod"

const orderDataSchema = z.object({
  food_items: z
    .array(z.string())
    .describe(
      "Array of simplified food/dish names (no prices, modifiers, or formatting). For example: 'Spaghetti Bolognese', 'Caesar Salad'",
    ),
  alcohol_items: z
    .array(z.string())
    .describe(
      "Array of simplified alcoholic beverage names (no prices, modifiers, or formatting). For example: 'Bud Light', 'Chardonnay'",
    ),
})

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File
    const restaurantId = formData.get("restaurantId") as string

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    if (!restaurantId) {
      return NextResponse.json({ error: "No restaurant ID provided" }, { status: 400 })
    }

    // Convert file to base64
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    const base64 = buffer.toString("base64")

    // Determine MIME type
    const mimeType = file.type || (file.name.endsWith(".pdf") ? "application/pdf" : "image/jpeg")

    const { object: orderData } = await generateObject({
      model: openai("gpt-4o"),
      schema: orderDataSchema,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `Extract only the food and drink items ordered from this restaurant bill ${mimeType.startsWith("image") ? "image" : "PDF"}.

IMPORTANT INSTRUCTIONS:
- Simplify names to the dish or beverage itself
- Remove ALL prices, modifiers, formatting, and quantity numbers
- Separate alcoholic and non-alcoholic items
- For food_items: include dishes, appetizers, entrees, desserts, non-alcoholic beverages
- For alcohol_items: include beer, wine, cocktails, spirits, any alcoholic drinks

EXPAND ABBREVIATIONS AND PARTIAL NAMES:
When you encounter abbreviated or shortened item names, expand them to full, readable names:
- "CHIX" / "CHK" / "CHICKEN" → "Chicken"
- "BF" / "BRF" / "BEEF" → "Beef"
- "PORK" / "PK" → "Pork"
- "SHR" / "SHMP" / "SHRIMP" → "Shrimp"
- "SAL" / "SALD" / "SALAD" → "Salad"
- Partial words like "Waff" → "Waffle"
- Incomplete dish names should be completed logically (e.g., "Chicken Waff Meal" → "Chicken Waffle Meal")

EXAMPLES:
Input: "CHIX Waff Meal $12, BF Burger $15, SHR Cocktail $18"
Output:
{
  "food_items": ["Chicken Waffle Meal", "Beef Burger"],
  "alcohol_items": ["Shrimp Cocktail"]
}

Input: "SAL Caesar $9, PORK Ribs $22, Bud Lt $6"
Output:
{
  "food_items": ["Salad Caesar", "Pork Ribs"],
  "alcohol_items": ["Bud Light"]
}`,
            },
            {
              type: "file",
              data: base64,
              mediaType: mimeType,
              filename: file.name,
            },
          ],
        },
      ],
    })

    const supabase = await createClient()
    const feedbackUrl = `${request.nextUrl.origin}/survey/`

    const { data: newOrder, error: insertError } = await supabase
      .from("orders")
      .insert([
        {
          restaurant_id: restaurantId,
          food_items: orderData.food_items,
          alcohol_items: orderData.alcohol_items,
        },
      ])
      .select()
      .single()

    if (insertError) {
      console.error("[v0] Insert order error:", insertError)
      return NextResponse.json({ error: "Failed to create order" }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      order: newOrder,
      extractedData: orderData,
      feedbackUrl: feedbackUrl + newOrder.id,
    })
  } catch (error) {
    console.error("[v0] Parse bill error:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to process bill" },
      { status: 500 },
    )
  }
}
