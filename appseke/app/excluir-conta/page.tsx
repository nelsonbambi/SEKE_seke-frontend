import Link from "next/link"
import { ArrowRight, Settings, ShieldCheck, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"

export const metadata = {
  title: "Eliminar a conta",
  description: "Como eliminar a sua conta e os dados associados na Seke.",
  alternates: { canonical: "/excluir-conta" },
  openGraph: {
    title: "Eliminar a conta | Seke",
    description: "Como eliminar a sua conta e os dados associados na Seke.",
    url: "/excluir-conta",
    type: "website" as const,
  },
  twitter: {
    card: "summary_large_image",
    title: "Eliminar a conta | Seke",
    description: "Como eliminar a sua conta e os dados associados na Seke.",
  },
}

const steps = [
  {
    icon: ArrowRight,
    title: "1. Inicie sessão",
    text: "Entre na sua conta Seke no site ou na aplicação Android.",
  },
  {
    icon: Settings,
    title: "2. Abra as configurações",
    text: "Aceda a Configurações → Privacidade.",
  },
  {
    icon: Trash2,
    title: "3. Confirme a eliminação",
    text: "Escolha “Eliminar conta”, escreva ELIMINAR e confirme. A conta fica inacessível de imediato.",
  },
] as const

export default function ExcluirContaPage() {
  return (
    <article className="mx-auto max-w-3xl pb-10 pt-2">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
        Privacidade e dados
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
        Eliminar a sua conta Seke
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
        Pode eliminar a sua conta e os dados pessoais associados sem reinstalar a aplicação.
        O mesmo processo está disponível dentro do site e da aplicação.
      </p>

      <ol className="mt-8 grid gap-4 sm:grid-cols-3">
        {steps.map((step) => {
          const Icon = step.icon
          return (
            <li key={step.title} className="rounded-2xl border border-border bg-card p-5">
              <span className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Icon className="size-4" aria-hidden />
              </span>
              <h2 className="mt-3 text-base font-semibold text-foreground">{step.title}</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
            </li>
          )
        })}
      </ol>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Button asChild className="h-11">
          <Link href="/auth/login">
            Iniciar sessão para eliminar
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </Button>
        <Button asChild variant="outline" className="h-11">
          <Link href="/configuracoes/privacidade">Abrir Privacidade e Segurança</Link>
        </Button>
      </div>

      <section className="mt-9 rounded-2xl border border-border bg-card p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
          <div>
            <h2 className="text-base font-semibold text-foreground">O que acontece à conta</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
              <li>A conta é desativada e todas as sessões são revogadas.</li>
              <li>
                O nome, e-mail, telefone, biografia, fotografia de perfil e localização do
                perfil são anonimizados ou removidos.
              </li>
              <li>
                São eliminados o perfil profissional, pedidos, propostas, conversas, mensagens,
                publicações, fotografias e restantes ficheiros associados à conta.
              </li>
              <li>
                Alguns registos técnicos mínimos de segurança podem ser conservados sem ligação
                directa ao perfil, conforme os prazos da Política de Privacidade.
              </li>
            </ul>
          </div>
        </div>
      </section>

      <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
        Para mais informações sobre prazos, direitos e contacto do responsável pelo tratamento,
        consulte a{" "}
        <Link href="/politica-de-privacidade" className="text-primary">
          Política de Privacidade
        </Link>
        . Se não conseguir iniciar sessão, use a recuperação de palavra-passe em{" "}
        <Link href="/auth/sendphone" className="text-primary">
          Esqueceu a palavra-passe?
        </Link>
      </p>
      <p className="mt-6 text-xs text-muted-foreground">Última atualização: dezembro de 2026</p>
    </article>
  )
}
