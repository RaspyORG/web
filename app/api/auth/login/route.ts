import { type NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"
import * as client from "openid-client"
import { findOne, updateOne } from "@/lib/db-operations"
import { logger } from "@/lib/logger"

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const token = searchParams.get("token")

  if (!token) {
    return NextResponse.json({ error: "Missing token" }, { status: 400 })
  }

  // Verify session
  const session = await findOne("verification_sessions", { token })

  if (!session) {
    return NextResponse.json({ error: "Invalid token" }, { status: 400 })
  }

  if (session.used) {
    return NextResponse.json({ error: "Token already used" }, { status: 400 })
  }

  if (session.expiresAt && new Date(session.expiresAt) < new Date()) {
    return NextResponse.json({ error: "Token expired" }, { status: 400 })
  }

  // Initialize OAuth
  const clientId = process.env.ROBLOX_CLIENT_ID
  const clientSecret = process.env.ROBLOX_CLIENT_SECRET

  if (!clientId || !clientSecret) {
    logger("ROBLOX_CLIENT_ID or ROBLOX_CLIENT_SECRET not set", "error")
    return NextResponse.json({ error: "OAuth not configured" }, { status: 500 })
  }

  const protocol = request.headers.get("x-forwarded-proto") || "https"
  const host = request.headers.get("host")
  const baseUrl = `${protocol}://${host}`

  const code_verifier = client.randomPKCECodeVerifier()
  const code_challenge = await client.calculatePKCECodeChallenge(code_verifier)
  const state = client.randomState()
  const nonce = client.randomNonce()

  await updateOne("verification_sessions", { token }, { $set: { state, nonce, code_verifier } })

  const cookieStore = await cookies()
  cookieStore.set("sessionToken", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 15, // 15 minutes
  })

  const redirectUri = `${baseUrl}/api/auth/callback`
  const authUrl = new URL("https://apis.roblox.com/oauth/v1/authorize")
  authUrl.searchParams.set("client_id", clientId)
  authUrl.searchParams.set("redirect_uri", redirectUri)
  authUrl.searchParams.set("response_type", "code")
  authUrl.searchParams.set("scope", "openid profile")
  authUrl.searchParams.set("state", state)
  authUrl.searchParams.set("nonce", nonce)
  authUrl.searchParams.set("code_challenge", code_challenge)
  authUrl.searchParams.set("code_challenge_method", "S256")

  console.log("[v0] Redirecting to OAuth with PKCE:", { redirectUri, state: state.substring(0, 10) })

  // Redirect to OAuth provider
  return NextResponse.redirect(authUrl.href)
}
