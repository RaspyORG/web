import { cookies } from "next/headers"
import { findOne } from "@/lib/db-operations"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default async function VerifySuccessPage() {
  let robloxInfo: { id: string; username: string } | null = null
  let discordId: string | null = null

  try {
    const cookieStore = await cookies()
    const robloxId = cookieStore.get("robloxId")?.value
    const robloxUsername = cookieStore.get("robloxUsername")?.value

    if (robloxId) {
      robloxInfo = {
        id: robloxId,
        username: robloxUsername || "unknown",
      }

      // Try to find the verification record
      const verification = await findOne("verifications", { robloxId }, { sort: { createdAt: -1 } })
      if (verification) {
        discordId = verification.discordId
      }
    }
  } catch (e) {
    // Ignore errors
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-background to-muted/20 p-4">
      <Card className="max-w-2xl w-full">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <CheckCircle2 className="w-16 h-16 text-green-500" />
          </div>
          <CardTitle className="text-3xl">Verification Complete!</CardTitle>
          <CardDescription className="text-lg">Your accounts have been successfully linked</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {robloxInfo && (
            <div className="bg-muted/50 p-4 rounded-lg space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Roblox ID:</span>
                <span className="font-mono font-semibold">{robloxInfo.id}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Roblox Username:</span>
                <span className="font-semibold">{robloxInfo.username}</span>
              </div>
              {discordId && (
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Discord ID:</span>
                  <span className="font-mono font-semibold">{discordId}</span>
                </div>
              )}
            </div>
          )}

          <div className="space-y-3 text-center">
            <p className="text-muted-foreground">
              You can now return to Discord. If you were expecting a role or in-server action, it should be processed
              shortly.
            </p>
            <Button asChild className="w-full">
              <Link href="https://discord.com" target="_blank" rel="noopener noreferrer">
                Return to Discord
              </Link>
            </Button>
          </div>

          <div className="text-center text-sm text-muted-foreground pt-4 border-t">
            <p>Managed by Raspy Foundation</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
