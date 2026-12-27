"use client"

import { useState } from "react"
import { Ban, Flag, MoreVertical, UserCheck } from "lucide-react"
import { ConfirmDialog } from "@/components/confirm-dialog/confirm-dialog"
import { ReportDialog } from "@/components/moderation/report-dialog"
import { useToast } from "@/components/ui/toaster"
import {
  blockUser,
  getModerationStatus,
  unblockUser,
  type ModerationTargetType,
} from "@/lib/moderation-client"

/**
 * Menu de segurança para UGC: denunciar uma publicação/utilizador e bloquear
 * ou desbloquear o autor. Usado nas publicações e no cabeçalho da conversa.
 */
export function ModerationMenu({
  userId,
  userName,
  reportTargetType = "user",
  reportTargetId,
  reportTargetLabel,
}: {
  userId: string
  userName: string
  reportTargetType?: Extract<ModerationTargetType, "post" | "user">
  reportTargetId?: string
  reportTargetLabel?: string
}) {
  const toast = useToast()
  const [blocked, setBlocked] = useState(false)
  const [statusLoading, setStatusLoading] = useState(false)
  const [checked, setChecked] = useState(false)
  const [reportOpen, setReportOpen] = useState(false)
  const [blockOpen, setBlockOpen] = useState(false)
  const [blocking, setBlocking] = useState(false)

  const closeMenu = (button: HTMLButtonElement) => {
    button.closest("details")?.removeAttribute("open")
  }

  const loadStatus = async () => {
    if (checked || statusLoading) return
    setChecked(true)
    setStatusLoading(true)
    const result = await getModerationStatus(userId)
    setStatusLoading(false)
    if (result.success) setBlocked(result.data.blocked_by_me)
  }

  const executeBlock = async () => {
    setBlocking(true)
    const result = await blockUser(userId)
    setBlocking(false)
    setBlockOpen(false)
    if (!result.success) {
      toast.error(result.error)
      return
    }
    setBlocked(true)
    toast.success(`${userName} foi bloqueado.`)
  }

  const executeUnblock = async () => {
    setBlocking(true)
    const result = await unblockUser(userId)
    setBlocking(false)
    if (!result.success) {
      toast.error(result.error)
      return
    }
    setBlocked(false)
    toast.success(`${userName} foi desbloqueado.`)
  }

  return (
    <>
      <details className="relative" onToggle={(event) => {
        if (event.currentTarget.open) void loadStatus()
      }}>
        <summary
          className="cursor-pointer list-none rounded-full p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground [&::-webkit-details-marker]:hidden"
          aria-label={`Denunciar ou bloquear ${userName}`}
          title="Segurança"
        >
          <MoreVertical className="size-5" aria-hidden />
        </summary>
        <div
          className="absolute right-0 z-20 mt-1 min-w-[13rem] rounded-md border border-border bg-popover py-1 text-popover-foreground shadow-md"
          role="menu"
        >
          <button
            type="button"
            role="menuitem"
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-foreground hover:bg-accent"
            onClick={(event) => {
              closeMenu(event.currentTarget)
              setReportOpen(true)
            }}
          >
            <Flag className="size-4 shrink-0" aria-hidden />
            Denunciar {reportTargetType === "post" ? "publicação" : "utilizador"}
          </button>
          <button
            type="button"
            role="menuitem"
            disabled={blocking || statusLoading}
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-foreground hover:bg-accent disabled:opacity-50"
            onClick={(event) => {
              closeMenu(event.currentTarget)
              if (blocked) void executeUnblock()
              else setBlockOpen(true)
            }}
          >
            {blocked ? (
              <UserCheck className="size-4 shrink-0" aria-hidden />
            ) : (
              <Ban className="size-4 shrink-0" aria-hidden />
            )}
            {blocked ? "Desbloquear utilizador" : "Bloquear utilizador"}
          </button>
        </div>
      </details>

      <ReportDialog
        open={reportOpen}
        onOpenChange={setReportOpen}
        targetType={reportTargetType}
        targetId={reportTargetId ?? userId}
        targetLabel={reportTargetLabel ?? userName}
      />

      <ConfirmDialog
        open={blockOpen}
        onOpenChange={(next) => {
          if (!blocking) setBlockOpen(next)
        }}
        title="Bloquear utilizador"
        description={`${userName} deixa de poder enviar-lhe mensagens e você não poderá enviar mensagens a esta pessoa.`}
        confirmLabel="Bloquear"
        onConfirm={() => void executeBlock()}
        loading={blocking}
        destructive
      />
    </>
  )
}
