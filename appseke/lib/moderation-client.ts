import { api, assertUuid, toOutcome, type Outcome } from "@/lib/seke-api"

export type ModerationTargetType = "post" | "message" | "user"
export type ReportReason = "spam" | "harassment" | "inappropriate" | "fraud" | "other"

export interface ReportInput {
  targetType: ModerationTargetType
  targetId: string
  reason: ReportReason
  details?: string
}

export function reportContent(
  input: ReportInput
): Promise<Outcome<{ report: { id: string; status: string; created_at?: string }; already_reported: boolean }>> {
  return toOutcome(() =>
    api<{ report: { id: string; status: string; created_at?: string }; already_reported: boolean }>(
      "moderation",
      "report",
      {
        method: "POST",
        body: {
          target_type: input.targetType,
          target_id: assertUuid(input.targetId, "Conteúdo"),
          reason: input.reason,
          details: input.details?.trim() || undefined,
        },
      }
    )
  )
}

export function blockUser(userId: string): Promise<Outcome<{ blocked: boolean }>> {
  return toOutcome(() =>
    api<{ blocked: boolean }>("moderation", "block", {
      method: "POST",
      body: { user_id: assertUuid(userId, "Utilizador") },
    })
  )
}

export function unblockUser(userId: string): Promise<Outcome<{ blocked: boolean }>> {
  return toOutcome(() =>
    api<{ blocked: boolean }>("moderation", "unblock", {
      method: "DELETE",
      body: { user_id: assertUuid(userId, "Utilizador") },
    })
  )
}

export function getModerationStatus(
  userId: string
): Promise<Outcome<{ blocked_by_me: boolean; blocked_me: boolean }>> {
  return toOutcome(() =>
    api<{ blocked_by_me: boolean; blocked_me: boolean }>("moderation", "status", {
      query: { user_id: assertUuid(userId, "Utilizador") },
    })
  )
}
