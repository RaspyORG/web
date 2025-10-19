import { type NextRequest, NextResponse } from "next/server"
import { insertOne } from "@/lib/db-operations"
import { logger } from "@/lib/logger"
import crypto from "crypto"

export async function POST(request: NextRequest) {
  console.log("[v0] Discord callback endpoint hit")

  try {
    const body = await request.json()
    const { discordId } = body

    console.log("[v0] Received discordId:", discordId)

    if (!discordId) {
      console.log("[v0] Error: discordId missing")
      return NextResponse.json({ error: "discordId required" }, { status: 400 })
    }

    // Create single-use token
    const token = crypto.randomBytes(24).toString("hex")
    const now = new Date()
    const expiresAt = new Date(now.getTime() + 15 * 60 * 1000) // 15 minutes

    console.log("[v0] Creating verification session with token:", token)

    await insertOne("verification_sessions", {
      token,
      discordId,
      createdAt: now,
      expiresAt,
      used: false,
    })

    const protocol = request.headers.get("x-forwarded-proto") || "https"
    const host = request.headers.get("host")
    const baseUrl = `${protocol}://${host}`

    const url = `${baseUrl}/login?token=${token}`

    console.log("[v0] Returning verification URL:", url)

    return NextResponse.json(
      { token, url },
      {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
        },
      },
    )
  } catch (err) {
    console.log("[v0] Error in Discord callback:", err)
    logger(err as Error, "error")
    return NextResponse.json(
      { error: "Failed to create session" },
      {
        status: 500,
        headers: {
          "Access-Control-Allow-Origin": "*",
        },
      },
    )
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  })
}
