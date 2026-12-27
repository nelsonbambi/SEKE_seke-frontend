import Link from "next/link"

export const metadata = {
  title: "Política de Privacidade",
  description: "Política de privacidade da plataforma Seke",
  alternates: { canonical: "/politica-de-privacidade" },
  openGraph: {
    title: "Política de Privacidade | Seke",
    description: "Política de privacidade da plataforma Seke",
    url: "/politica-de-privacidade",
    type: "website" as const,
  },
  twitter: {
    card: "summary_large_image",
    title: "Política de Privacidade | Seke",
    description: "Política de privacidade da plataforma Seke",
  },
}

export default function PoliticaDePrivacidadePage() {
  return (
    <article className="mx-auto max-w-3xl prose prose-neutral">
      <h1 className="text-3xl font-semibold mb-2 text-foreground">
        Política de Privacidade
      </h1>
      <p className="text-sm mb-8 text-muted-foreground">
        Última atualização: dezembro de 2026
      </p>

      <section className="space-y-4 text-sm leading-relaxed text-foreground">
        <p>
          A Seke valoriza a sua privacidade. Esta política descreve como recolhemos, utilizamos e
          protegemos os seus dados pessoais.
        </p>

        <h2 className="text-lg font-semibold pt-2">1. Dados que recolhemos</h2>
        <p>
          Recolhemos os dados que fornece ao criar ou atualizar a conta: nome, e-mail, telefone,
          palavra-passe (guardada apenas como derivação criptográfica), tipo de conta, fotografia,
          biografia, localização de perfil e dados do perfil profissional. Recolhemos também os
          pedidos, propostas, mensagens, fotografias, publicações, localizações partilhadas e
          restantes conteúdos que submete na plataforma.
        </p>
        <p>
          São ainda tratados dados técnicos de segurança (endereço IP, agente do utilizador,
          data/hora e ações relevantes) e, quando autoriza a localização, coordenadas usadas para
          apresentar profissionais próximos ou partilhar a sua posição numa conversa.
        </p>

        <h2 className="text-lg font-semibold pt-2">2. Finalidade do tratamento</h2>
        <p>
          Utilizamos os dados para criar e autenticar a conta, apresentar perfis e profissionais,
          intermediar pedidos e propostas, entregar mensagens, prevenir abuso e fraude, cumprir
          obrigações legais e melhorar a fiabilidade do serviço. Não usamos os dados para
          publicidade nem os vendemos.
        </p>

        <h2 className="text-lg font-semibold pt-2">3. Partilha de dados</h2>
        <p>
          Não vendemos os seus dados pessoais. Usamos prestadores que tratam dados em nosso nome,
          designadamente Supabase (base de dados, autenticação e ficheiros), Google (quando escolhe
          iniciar sessão com Google), serviços de geocodificação (para converter localização em
          zona) e prestadores de e-mail/SMS para comunicações transacionais. Os conteúdos que
          publica ou partilha com outro utilizador são visíveis para as pessoas a quem se destina.
        </p>

        <h2 className="text-lg font-semibold pt-2">4. Segurança</h2>
        <p>
          Usamos HTTPS nas comunicações com a API e sessões com tokens de curta duração e renovação
          revogável. As fotografias privadas de pedidos e conversas são lidas apenas após
          autorização, sem exposição do endereço do ficheiro. Aplicamos medidas técnicas e
          organizacionais para reduzir o risco de acesso não autorizado, perda ou alteração.
        </p>

        <h2 className="text-lg font-semibold pt-2">5. Os seus direitos</h2>
        <p>
          Pode atualizar os seus dados em Perfil ou Configurações, retirar permissões de
          localização nas definições do dispositivo e eliminar a conta em Configurações →
          Privacidade → Eliminar conta. Também pode pedir a eliminação a partir da página{" "}
          <Link href="/excluir-conta" className="text-primary">
            eliminar a sua conta
          </Link>
          .
        </p>
        <p>
          A eliminação revoga as sessões e anonimiza o perfil (nome, e-mail, telefone, biografia,
          fotografia e localização). Conteúdos como pedidos, propostas, mensagens, publicações e
          registos técnicos de segurança podem ser conservados de forma dissociada do perfil para
          segurança, prevenção de fraude e cumprimento de obrigações legais. Para exercer os
          restantes direitos, utilize os canais oficiais da Seke.
        </p>

        <h2 className="text-lg font-semibold pt-2">6. Cookies e tecnologias similares</h2>
        <p>
          Usamos armazenamento local e de sessão para manter a autenticação, preferências de tema,
          som de conversa e segurança. Não foram encontrados SDKs de publicidade ou analytics de
          terceiros. A aplicação Android mantém cache e cookies do WebView para o funcionamento da
          sessão.
        </p>

        <h2 className="text-lg font-semibold pt-2">7. Conservação</h2>
        <p>
          Conservamos os dados da conta enquanto a conta estiver ativa e aplicamos os prazos
          necessários para segurança, prevenção de fraude e obrigações legais após a eliminação.
          Os registos de segurança podem ser conservados por até 90 dias, salvo prazo legal
          superior.
        </p>

        <h2 className="text-lg font-semibold pt-2">8. Menores</h2>
        <p>
          A plataforma não é dirigida intencionalmente a crianças. Se acreditar que uma criança
          criou uma conta ou forneceu dados pessoais, contacte-nos pelos canais oficiais para
          eliminarmos esses dados.
        </p>

        <h2 className="text-lg font-semibold pt-2">9. Alterações</h2>
        <p>
          Alterações relevantes a esta política serão refletidas nesta página com atualização da
          data. O uso continuado após a publicação constitui conhecimento da versão revista.
        </p>
      </section>

      <p className="mt-10 text-sm text-muted-foreground">
        Consulte também os{" "}
        <Link href="/termos-de-uso" className="text-primary">
          Termos de Uso
        </Link>
        .
      </p>
    </article>
  )
}
