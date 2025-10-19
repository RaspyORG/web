import { redirect } from "next/navigation"
import { findOne } from "@/lib/db-operations"

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>
}) {
  const params = await searchParams
  const token = params.token

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="max-w-md p-8 bg-card rounded-lg border">
          <h1 className="text-2xl font-bold text-destructive mb-4">Missing Token</h1>
          <p className="text-muted-foreground">
            This verification link is invalid. Please request a new verification link from Discord.
          </p>
        </div>
      </div>
    )
  }

  // Verify session
  const session = await findOne("verification_sessions", { token })

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="max-w-md p-8 bg-card rounded-lg border">
          <h1 className="text-2xl font-bold text-destructive mb-4">Invalid Token</h1>
          <p className="text-muted-foreground">
            This verification link is invalid or has expired. Please request a new one from Discord.
          </p>
        </div>
      </div>
    )
  }

  if (session.used) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="max-w-md p-8 bg-card rounded-lg border">
          <h1 className="text-2xl font-bold text-destructive mb-4">Token Already Used</h1>
          <p className="text-muted-foreground">
            This verification link has already been used. Please request a new one if needed.
          </p>
        </div>
      </div>
    )
  }

  if (session.expiresAt && new Date(session.expiresAt) < new Date()) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="max-w-md p-8 bg-card rounded-lg border">
          <h1 className="text-2xl font-bold text-destructive mb-4">Token Expired</h1>
          <p className="text-muted-foreground">
            This verification link has expired. Please request a new one from Discord.
          </p>
        </div>
      </div>
    )
  }

  redirect(`/api/auth/login?token=${token}`)
}
