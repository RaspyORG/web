import { getDatabase } from "./mongodb"
import type { Document, Filter, UpdateFilter, FindOptions } from "mongodb"

export interface VerificationSession {
  token: string
  discordId: string
  createdAt: Date
  expiresAt: Date
  used: boolean
  usedAt?: Date
  state?: string
  nonce?: string
}

export interface Verification {
  discordId: string
  robloxId: string
  robloxUsername: string | null
  createdAt: Date
}

export async function insertOne<T extends Document>(collectionName: string, document: T): Promise<void> {
  const db = await getDatabase()
  await db.collection(collectionName).insertOne(document)
}

export async function findOne<T extends Document>(
  collectionName: string,
  filter: Filter<T>,
  options?: FindOptions,
): Promise<T | null> {
  const db = await getDatabase()
  return db.collection<T>(collectionName).findOne(filter, options) as Promise<T | null>
}

export async function updateOne<T extends Document>(
  collectionName: string,
  filter: Filter<T>,
  update: UpdateFilter<T>,
): Promise<void> {
  const db = await getDatabase()
  await db.collection(collectionName).updateOne(filter, update)
}

export async function createIndexes(): Promise<void> {
  const db = await getDatabase()

  // Create indexes for verification_sessions
  await db.collection("verification_sessions").createIndex({ token: 1 }, { unique: true })
  await db.collection("verification_sessions").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 })

  // Create indexes for verifications
  await db.collection("verifications").createIndex({ discordId: 1 })
  await db.collection("verifications").createIndex({ robloxId: 1 })
}
