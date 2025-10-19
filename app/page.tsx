import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle2, Shield, Zap } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="space-y-4">
            <h1 className="text-5xl font-bold tracking-tight">MDOT Verification Server</h1>
            <p className="text-xl text-muted-foreground">Secure Roblox to Discord verification powered by OAuth 2.0</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mt-12">
            <Card>
              <CardHeader>
                <Shield className="w-10 h-10 mb-2 text-primary" />
                <CardTitle>Secure</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>OAuth 2.0 authentication ensures your Roblox account stays safe</CardDescription>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Zap className="w-10 h-10 mb-2 text-primary" />
                <CardTitle>Fast</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>Quick verification process that takes less than a minute</CardDescription>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CheckCircle2 className="w-10 h-10 mb-2 text-primary" />
                <CardTitle>Reliable</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>Built on Vercel infrastructure for 99.9% uptime</CardDescription>
              </CardContent>
            </Card>
          </div>

          <div className="mt-12 p-6 bg-muted/50 rounded-lg">
            <h2 className="text-2xl font-semibold mb-4">How It Works</h2>
            <ol className="text-left max-w-2xl mx-auto space-y-3">
              <li className="flex gap-3">
                <span className="font-bold text-primary">1.</span>
                <span>Your Discord bot sends a verification request to this server</span>
              </li>
              <li className="flex gap-3">
                <span className="font-bold text-primary">2.</span>
                <span>You receive a secure verification link via Discord DM</span>
              </li>
              <li className="flex gap-3">
                <span className="font-bold text-primary">3.</span>
                <span>Click the link and authenticate with your Roblox account</span>
              </li>
              <li className="flex gap-3">
                <span className="font-bold text-primary">4.</span>
                <span>Your Discord and Roblox accounts are securely linked</span>
              </li>
            </ol>
          </div>

          <footer className="mt-16 text-sm text-muted-foreground">
            <p>Managed by Raspy Foundation</p>
            <p className="mt-2">Verification server is running and ready</p>
          </footer>
        </div>
      </div>
    </div>
  )
}
