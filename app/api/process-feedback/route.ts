import { type NextRequest, NextResponse } from "next/server"
import { generateObject } from "ai"
import { openai } from "@ai-sdk/openai"
import { z } from "zod"
import { createClient } from "@/lib/supabase/server"

const feedbackSchema = z.object({
  summary: z
    .string()
    .describe(
      "A concise summary of the key takeaways from the customer's feedback, highlighting main points about food, service, atmosphere, and any specific issues or praise",
    ),
  generatedReview: z
    .string()
    .describe(
      "A polished, professional Google Maps-style review (2-3 sentences) that captures the essence of their experience in a positive yet honest way",
    ),
  categories: z
    .array(z.string())
    .describe(
      "Auto-tagged categories from the feedback such as: Food Quality, Service, Atmosphere, Timing, Cleanliness, Value, Drinks, Staff Friendliness, etc.",
    ),
})

export async function POST(request: NextRequest) {
  try {
    const { orderId, transcript } = await request.json()

    if (!orderId || !transcript) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Use AI to analyze the feedback
    const { object: analysis } = await generateObject({
      model: openai("gpt-4o"),
      schema: feedbackSchema,
      prompt: `Analyze this restaurant feedback and extract insights:

Customer Feedback: "${transcript}"

Generate:
1. A summary of key takeaways (what they liked, what needs improvement, specific details)
2. A polished Google Maps review (2-3 sentences, balanced and helpful)
3. Relevant categories that apply to this feedback

Be constructive and focus on actionable insights for the restaurant.`,
    })

    // Save to database
    const supabase = await createClient()
    const { error: insertError } = await supabase.from("feedback").insert([
      {
        order_id: orderId,
        transcript,
        summary: analysis.summary,
        generated_review: analysis.generatedReview,
        categories: analysis.categories,
      },
    ])

    if (insertError) {
      console.error("[v0] Insert feedback error:", insertError)
      return NextResponse.json({ error: "Failed to save feedback" }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Process feedback error:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to process feedback" },
      { status: 500 },
    )
  }
}
