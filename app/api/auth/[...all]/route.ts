import { toNextJsHandler } from "better-auth/next-js"

import { auth } from "@/lib/auth"

// All BetterAuth endpoints: sign-up/sign-in, session, Google callback,
// /api/auth/token (JWT for the Express API) and /api/auth/jwks.
export const { GET, POST, PATCH, PUT, DELETE } = toNextJsHandler(auth)
