import { NextResponse } from "next/server"
import { createIndexes } from "@/lib/db-operations"
import { logger } from "@/lib/logger"

export async function GET() {
  try {
    await createIndexes()
    logger("Database indexes created successfully", "log")
    return NextResponse.json({ success: true, message: "Database initialized" })
  } catch (err) {
    logger(err as Error, "error")
    return NextResponse.json({ error: "Failed to initialize database" }, { status: 500 })
  }
}
