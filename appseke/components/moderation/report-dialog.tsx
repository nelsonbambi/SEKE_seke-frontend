"use client"

import { useState } from "react"
import { ConfirmDialog } from "@/components/confirm-dialog/confirm-dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/components/ui/toaster"
import {
  reportContent,
  type ModerationTargetType,
  type ReportReason,
} from "@/lib/moderation-client"

const REASONS: { id: ReportReason; label: string }[] = [
  { id: "spam", label: "Spam ou publicidade enganosa" },
  { id: "harassment", label: "Assédio, ameaças ou discurso de ódio" },
  { id: "inappropriate", label: "Conteúdo inadequado ou sexual" },
  { id: "fraud", label: "Fraude, burla ou informação falsa" },
  { id: "other", label: "Outro motivo" },
]

export function ReportDialog({
  open,
  onOpenChange,
  targetType,
  targetId,
  targetLabel,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  targetType: ModerationTargetType
  targetId: string
  targetLabel: string
}) {
  const toast = useToast()
  const [reason, setReason] = useState<ReportReason>("inappropriate")
  const [details, setDetails] = useState("")
  const [loading, setLoading] = useState(false)

  const reset = () => {
    setReason("inappropriate")
    setDetails("")
  }

  const close = (next: boolean) => {
    if (loading) return
    if (!next) reset()
    onOpenChange(next)
  }

  const submit = async () => {
    setLoading(true)
    const result = await reportContent({ targetType, targetId, reason, details })
    setLoading(false)
    if (!result.success) {
      toast.error(result.error)
      return
    }
    toast.success(
      result.data.already_reported
        ? "Já tínhamos recebido esta denúncia. Obrigado."
        : "Denúncia enviada. Obrigado por ajudar a manter a Seke segura."
    )
    reset()
    onOpenChange(false)
  }

  const noun = targetType === "post" ? "publicação" : targetType === "message" ? "mensagem" : "utilizador"

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={close}
      title={`Denunciar ${noun}`}
      description={`A denúncia é confidencial. Diga-nos o que se passa com ${targetLabel}.`}
      confirmLabel="Enviar denúncia"
      onConfirm={() => void submit()}
      loading={loading}
      confirmDisabled={loading}
    >
      <fieldset className="space-y-2" disabled={loading}>
        <legend className="mb-1.5 text-sm font-medium text-foreground">Motivo</legend>
        {REASONS.map((item) => (
          <label
            key={item.id}
            className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-border px-3 py-2 text-sm leading-snug text-foreground hover:bg-accent"
          >
            <input
              type="radio"
              name="report-reason"
              value={item.id}
              checked={reason === item.id}
              onChange={() => setReason(item.id)}
              className="mt-0.5 accent-[var(--primary)]"
            />
            {item.label}
          </label>
        ))}
      </fieldset>
      <div className="grid gap-1.5">
        <Label htmlFor="report-details" className="text-xs">
          Detalhes (opcional)
        </Label>
        <Textarea
          id="report-details"
          value={details}
          onChange={(event) => setDetails(event.target.value)}
          maxLength={1000}
          rows={3}
          placeholder="Explique brevemente o problema…"
          disabled={loading}
        />
      </div>
    </ConfirmDialog>
  )
}
