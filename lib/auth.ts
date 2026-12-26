import "server-only"

import { betterAuth, type BetterAuthOptions } from "better-auth"
import { mongodbAdapter } from "better-auth/adapters/mongodb"
import { APIError, createAuthMiddleware } from "better-auth/api"
import { nextCookies } from "better-auth/next-js"
import { jwt } from "better-auth/plugins"
import { ObjectId } from "mongodb"

import { db, mongoClient } from "@/lib/db"
import {
  passwordSchema,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  SELLER_STATUSES,
  signUpBodySchema,
  updateUserBodySchema,
  USER_ROLES,
  type AccountType,
  type SellerStatus,
  type UserRole,
} from "@/lib/validations/auth"

/**
 * BetterAuth runs inside Next.js so the session cookie stays first-party on
 * the client domain. The Express API never sees that cookie: it receives a
 * short-lived JWT (from /api/auth/token) and verifies it against
 * /api/auth/jwks. The issuer and audience below must match the server's check.
 */

const baseURL =
  process.env.BETTER_AUTH_URL ??
  process.env.NEXT_PUBLIC_SITE_URL ??
  "http://localhost:3000"

const trustedOrigins = Array.from(
  new Set(
    [baseURL, process.env.NEXT_PUBLIC_SITE_URL].filter(
      (origin): origin is string => Boolean(origin)
    )
  )
)

/** Google sign-in is offered only when both keys are configured. */
export const googleAuthEnabled = Boolean(
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
)

const socialProviders: BetterAuthOptions["socialProviders"] = googleAuthEnabled
  ? {
      google: {
        clientId: process.env.GOOGLE_CLIENT_ID as string,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
        // New Google accounts always start as buyers; selling goes through
        // the become-a-seller application.
        prompt: "select_account",
      },
    }
  : undefined

/** First validation message from a failed zod parse. */
function firstIssue(error: { issues: { message: string }[] }): string {
  return error.issues[0]?.message ?? "Invalid request"
}

function roleFor(accountType: AccountType): {
  role: UserRole
  sellerStatus: SellerStatus | null
} {
  return accountType === "sell"
    ? { role: "seller", sellerStatus: "pending" }
    : { role: "user", sellerStatus: null }
}

export const auth = betterAuth({
  appName: "Bechedaw.com",
  baseURL,
  trustedOrigins,
  database: mongodbAdapter(db, { client: mongoClient }),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: PASSWORD_MIN_LENGTH,
    maxPasswordLength: PASSWORD_MAX_LENGTH,
    autoSignIn: true,
  },
  socialProviders,

  user: {
    // Requirements name the collection `users`. Passwords are stored by
    // BetterAuth in the `account` collection, never on the user document.
    modelName: "users",
    additionalFields: {
      // `input: false` = a client can never set these through sign-up or
      // update-user. Only server hooks and the Express admin API change them.
      role: {
        type: [...USER_ROLES],
        required: false,
        defaultValue: "user",
        input: false,
      },
      sellerStatus: {
        type: [...SELLER_STATUSES],
        required: false,
        defaultValue: null,
        input: false,
      },
      isBanned: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
      // An admin paused this seller: no seller tools, listings hidden; the
      // account can still buy.
      isSuspended: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
      // Saved through the API's PATCH /users/me (validated there), never
      // through BetterAuth's update-user.
      phone: { type: "string", required: false, input: false },
      address: { type: "string", required: false, input: false },
      businessName: { type: "string", required: false, input: false },
      businessDescription: { type: "string", required: false, input: false },
      // Managed by the Express API; kept out of the session payload.
      wishlist: {
        type: "string[]",
        required: false,
        defaultValue: [],
        input: false,
        returned: false,
      },
    },
  },

  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // refresh the expiry once a day
    cookieCache: { enabled: true, maxAge: 5 * 60 },
  },

  hooks: {
    // Same rules as the register form (zod), enforced again on the server.
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/sign-up/email") {
        const parsed = signUpBodySchema.safeParse(ctx.body)
        if (!parsed.success) {
          throw new APIError("BAD_REQUEST", {
            message: firstIssue(parsed.error),
          })
        }
        return
      }

      if (ctx.path === "/update-user") {
        const parsed = updateUserBodySchema.safeParse(ctx.body)
        if (!parsed.success) {
          throw new APIError("BAD_REQUEST", {
            message: firstIssue(parsed.error),
          })
        }
        return
      }

      if (ctx.path === "/change-password" || ctx.path === "/reset-password") {
        const parsed = passwordSchema.safeParse(ctx.body?.newPassword)
        if (!parsed.success) {
          throw new APIError("BAD_REQUEST", {
            message: firstIssue(parsed.error),
          })
        }
      }
    }),
  },

  databaseHooks: {
    user: {
      create: {
        // Map the Buy/Sell choice to role + sellerStatus. Anything else in
        // the request (e.g. a forged `role`) is ignored.
        before: async (user, ctx) => {
          const parsed = signUpBodySchema.shape.accountType.safeParse(
            ctx?.body?.accountType
          )
          const accountType: AccountType = parsed.success ? parsed.data : "buy"
          return {
            data: {
              ...user,
              ...roleFor(accountType),
              isBanned: false,
              isSuspended: false,
              wishlist: [],
            },
          }
        },
        // A Sell registration starts a pending seller application. The user
        // adds business details and an ID document on /dashboard/become-seller
        // (which sets submittedAt); only then does it reach the admin queue.
        after: async (user) => {
          if (user.role !== "seller") return
          await db.collection("sellerApplications").insertOne({
            userId: new ObjectId(user.id),
            businessName: null,
            businessDescription: null,
            phone: null,
            nidOrDocument: null,
            status: "pending",
            reviewedBy: null,
            reviewedAt: null,
            rejectionReason: null,
            source: "registration",
            submittedAt: null,
            createdAt: new Date(),
            updatedAt: new Date(),
          })
        },
      },
    },
    session: {
      create: {
        // Banned users can't start a new session (email or Google).
        before: async (session, ctx) => {
          const found = await ctx?.context.internalAdapter.findUserById(
            session.userId
          )
          if (found && (found as { isBanned?: boolean }).isBanned) {
            throw new APIError("FORBIDDEN", {
              message:
                "This account has been suspended. Contact support for help.",
            })
          }
        },
      },
    },
  },

  plugins: [
    jwt({
      jwt: {
        issuer: baseURL,
        audience: baseURL,
        expirationTime: "15m",
        // Only what the API needs to route the request. The API still
        // reloads the user from MongoDB for the authoritative role/ban state.
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          sellerStatus: user.sellerStatus ?? null,
        }),
      },
    }),
    // Must stay last: lets server actions set auth cookies.
    nextCookies(),
  ],
})

export type Session = typeof auth.$Infer.Session
export type SessionUser = Session["user"]
