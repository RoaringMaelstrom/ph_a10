import "server-only"

import { MongoClient, type Db } from "mongodb"

/**
 * One MongoClient per server process. In dev, hot reloads re-evaluate this
 * module, and on Vercel warm invocations reuse the same instance, so the
 * client is cached on globalThis to avoid opening a new pool every time.
 * The driver connects lazily on the first operation.
 */

const globalForMongo = globalThis as typeof globalThis & {
  _bechedawMongoClient?: MongoClient
}

function requireEnv(name: string): string {
  const value = process.env[name]
  if (!value) {
    throw new Error(
      `Missing environment variable ${name}. Add it to .env.local (see .env.example).`
    )
  }
  return value
}

export const mongoClient: MongoClient = (globalForMongo._bechedawMongoClient ??=
  new MongoClient(requireEnv("MONGODB_URI"), {
    appName: "bechedaw-client",
  }))

export const db: Db = mongoClient.db(process.env.DB_NAME || "bechedaw")
