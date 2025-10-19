import { type NextRequest, NextResponse } from "next/server"
import * as client from "openid-client"
import { findOne, insertOne, updateOne } from "@/lib/db-operations"
import { logger } from "@/lib/logger"
import { cookies } from "next/headers"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const code = searchParams.get("code")
    const state = searchParams.get("state")

    console.log("[v0] OAuth callback received:", { code: !!code, state: !!state })

    if (!code || !state) {
      return new NextResponse("Missing code or state", { status: 400 })
    }

    // Get session token from cookie
    const cookieStore = await cookies()
    const sessionToken = cookieStore.get("sessionToken")?.value

    console.log("[v0] Session token from cookie:", { hasSessionToken: !!sessionToken })

    if (!sessionToken) {
      return new NextResponse("Missing session token", { status: 400 })
    }

    const session = await findOne("verification_sessions", { token: sessionToken })
    if (!session) {
      return new NextResponse("Invalid session", { status: 400 })
    }
    if (session.used) {
      return new NextResponse("Session already used", { status: 400 })
    }
    if (session.expiresAt && new Date(session.expiresAt) < new Date()) {
      return new NextResponse("Session expired", { status: 400 })
    }

    if (state !== session.state) {
      console.log("[v0] State mismatch:", { received: state, expected: session.state })
      return new NextResponse("State mismatch", { status: 400 })
    }

    // Initialize OIDC client
    const clientId = process.env.ROBLOX_CLIENT_ID
    const clientSecret = process.env.ROBLOX_CLIENT_SECRET

    if (!clientId || !clientSecret) {
      logger("ROBLOX_CLIENT_ID or ROBLOX_CLIENT_SECRET not set", "error")
      return new NextResponse("OAuth not configured", { status: 500 })
    }

    const protocol = request.headers.get("x-forwarded-proto") || "https"
    const host = request.headers.get("host")
    const baseUrl = `${protocol}://${host}`

    console.log("[v0] Base URL:", baseUrl)

    const issuerUrl = new URL("https://apis.roblox.com/oauth/")
    const config = await client.discovery(issuerUrl, clientId, clientSecret)

    const currentUrl = new URL(request.url)
    console.log("[v0] Processing callback URL:", currentUrl.href)

    const tokens = await client.authorizationCodeGrant(config, currentUrl, {
      pkceCodeVerifier: session.code_verifier,
      expectedState: session.state,
      expectedNonce: session.nonce,
      idTokenExpected: true,
    })

    console.log("[v0] Tokens received successfully")

    const claims = tokens.claims()
    if (!claims) {
      logger("No claims in token response", "error")
      return new NextResponse("Invalid token response", { status: 500 })
    }

    const robloxId = claims.sub
    const robloxUsername = (claims.preferred_username as string) || null

    console.log("[v0] User verified:", { robloxId, robloxUsername })

    if (!robloxId) {
      logger("Roblox sub claim missing", "error")
      return new NextResponse("Roblox ID missing", { status: 500 })
    }

    // Save verification
    await insertOne("verifications", {
      discordId: session.discordId,
      robloxId,
      robloxUsername,
      createdAt: new Date(),
    })

    // Mark session as used
    await updateOne("verification_sessions", { token: sessionToken }, { $set: { used: true, usedAt: new Date() } })

    // Clear cookies and redirect to success page
    const response = NextResponse.redirect(new URL("/verify-success", baseUrl))

    response.cookies.set("robloxId", robloxId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24, // 1 day
    })

    response.cookies.set("robloxUsername", robloxUsername || "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24,
    })

    response.cookies.delete("sessionToken")

    return response
  } catch (err) {
    console.error("[v0] OAuth callback error:", err)
    logger(err as Error, "error")
    return new NextResponse("OAuth callback failed: " + (err instanceof Error ? err.message : "Unknown error"), {
      status: 500,
    })
  }
}
