import { z } from "zod"

/**
 * Reasons an admin gives when rejecting, removing, banning or suspending.
 * The person affected reads them in their notification, so they must say
 * something useful. Mirror these limits in the server schemas (S8, S9).
 */
export const MODERATION_REASON_MIN = 10
export const MODERATION_REASON_MAX = 500

export const moderationReasonSchema = z
  .string()
  .trim()
  .min(
    MODERATION_REASON_MIN,
    `Write at least ${MODERATION_REASON_MIN} characters so they know what to fix`
  )
  .max(
    MODERATION_REASON_MAX,
    `Keep it under ${MODERATION_REASON_MAX} characters`
  )
