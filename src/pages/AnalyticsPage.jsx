// Ícones: porcentagem (taxa de conclusão), chama (sequência recente),
// cronômetro (tempo médio) e calendário com check (no prazo).
import { CalendarCheck, Flame, Percent, Timer } from 'lucide-react'

import { Card } from '../components/Card'
// Mostra "carregando"/"erro" antes de exibir o conteúdo da página.
import { PageStateBoundary } from '../components/PageStateBoundary'
import { PriorityBadge } from '../components/PriorityBadge'
import { StatCard } from '../components/StatCard'
// Análises calculadas pela API (GET /tasks/analytics).
import { useAnalytics } from '../hooks/useAnalytics'
// Estilos exclusivos desta página (CSS Module).
import styles from '../styles/pages/AnalyticsPage.module.css'

// Quantos dias aparecem no gráfico "Concluídas por dia".
const DIAS_JANELA = 7
// Formatador do nome do dia da semana abreviado em português ("seg.", "ter."...).
const FORMATADOR_DIA_SEMANA = new Intl.DateTimeFormat('pt-BR', { weekday: 'short' })
// Mais urgente primeiro — define a ordem em que as barras de prioridade aparecem.
const ORDEM_PRIORIDADE = ['urgente', 'alta', 'media', 'baixa']

/**
 * Nasce na Fase 7 — a "evolução" que a Landing (`LandingFeatures`) já
 * descrevia desde a Fase 3. Dois gráficos desenhados na mão em CSS (barra
 * vertical proporcional à maior contagem do conjunto; barra horizontal pro
 * mesmo princípio aplicado a 4 categorias), mesma técnica do
 * `ReadingStatsCharts` do Lythra — sem biblioteca de gráfico, porque isto é
 * um painel de produtividade simples, não uma plataforma de BI.
 *
 * Os números vêm prontos da API (`useAnalytics`): o navegador não percorre
 * mais a lista de tarefas para calcular nada, só desenha o que recebe.
 */
function AnalyticsPage() {
  // Uma chamada: GET /tasks/analytics?dias=7. `dado` guarda a resposta da API.
  const { dado, carregando, erro, recarregar } = useAnalytics(DIAS_JANELA)

  // Antes da primeira resposta `dado` é `null`; `?.` e `??` dão valores padrão.
  const taxaConclusao = dado?.taxaConclusao ?? 0
  const concluidasNaJanela = dado?.concluidasNaJanela ?? 0
  // A API devolve `{ dia: 'AAAA-MM-DD', quantidade }`. Montamos a data como
  // horário LOCAL (`T00:00:00`) para o nome do dia da semana não cair no dia errado.
  const porDia = (dado?.concluidasPorDia ?? []).map(({ dia, quantidade }) => ({
    chave: dia,
    label: FORMATADOR_DIA_SEMANA.format(new Date(`${dia}T00:00:00`)),
    quantidade,
  }))
  // Maior valor do conjunto: a barra mais alta ocupa 100% da altura e as
  // demais são proporcionais. `Math.max(1, ...)` evita dividir por zero
  // quando todos os dias estão zerados.
  const maiorPorDia = Math.max(1, ...porDia.map((dia) => dia.quantidade))

  // Dados do gráfico de barras horizontais (pendentes por prioridade).
  const porPrioridade = ORDEM_PRIORIDADE.map((prioridade) => ({
    prioridade,
    quantidade: dado?.pendentesPorPrioridade[prioridade] ?? 0,
  }))
  const maiorPorPrioridade = Math.max(1, ...porPrioridade.map((item) => item.quantidade))

  // Podem vir `null` da API (por exemplo, quando ainda não há tarefa concluída).
  const tempoMedio = dado?.tempoMedioConclusaoDias
  const noPrazo = dado?.percentualNoPrazo

  return (
    <div className={styles.wrapper}>
      <div className={styles.cabecalho}>
        <h1 className={styles.titulo}>Analytics</h1>
        <p className={styles.subtitulo}>Sua produtividade em números.</p>
      </div>

      {/* Enquanto carrega/erra, mostra o aviso; no caso feliz, mostra os gráficos. */}
      <PageStateBoundary
        carregando={carregando}
        erro={erro}
        recarregar={recarregar}
        mensagemCarregando="Calculando suas estatísticas..."
      >
        <div className={styles.stats}>
          <StatCard icon={Percent} label="Taxa de conclusão" value={`${taxaConclusao}%`} tone="primary" />
          <StatCard icon={Flame} label="Concluídas em 7 dias" value={concluidasNaJanela} tone="success" />
          <StatCard
            icon={Timer}
            label="Tempo médio para concluir"
            value={tempoMedio == null ? '—' : `${tempoMedio.toLocaleString('pt-BR')} dias`}
          />
          <StatCard
            icon={CalendarCheck}
            label="Concluídas no prazo"
            value={noPrazo == null ? '—' : `${noPrazo}%`}
            tone="primary"
          />
        </div>

        {/* Gráfico 1: barras verticais, uma por dia. */}
        <Card className={styles.card}>
          <h2 className={styles.cardTitulo}>Concluídas por dia</h2>
          {/* Para leitores de tela, o gráfico inteiro é UMA imagem (`role="img"`)
           * descrita pelo `aria-label`, em vez de vários elementos soltos. */}
          <div className={styles.grafico} role="img" aria-label="Gráfico de tarefas concluídas nos últimos 7 dias">
            {porDia.map((dia) => (
              <div key={dia.chave} className={styles.coluna}>
                {/* Número acima da barra (vazio quando é zero, para não poluir). */}
                <span className={styles.colunaValor}>{dia.quantidade > 0 ? dia.quantidade : ''}</span>
                {/* Altura da barra = proporção da quantidade em relação à maior. */}
                <div className={styles.barra} style={{ height: `${(dia.quantidade / maiorPorDia) * 100}%` }} />
                <span className={styles.colunaLabel}>{dia.label}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Gráfico 2: barras horizontais, uma por prioridade. */}
        <Card className={styles.card}>
          <h2 className={styles.cardTitulo}>Pendentes por prioridade</h2>
          <div className={styles.linhasPrioridade}>
            {porPrioridade.map(({ prioridade, quantidade }) => (
              <div key={prioridade} className={styles.linhaPrioridade}>
                <PriorityBadge prioridade={prioridade} />
                {/* A "trilha" é o fundo cinza; a barra colorida dentro dela tem
                 * largura proporcional à quantidade. */}
                <div className={styles.trilha}>
                  <div
                    className={styles.trilhaBarra}
                    style={{ width: `${(quantidade / maiorPorPrioridade) * 100}%` }}
                  />
                </div>
                <span className={styles.linhaQuantidade}>{quantidade}</span>
              </div>
            ))}
          </div>
        </Card>
      </PageStateBoundary>
    </div>
  )
}

export { AnalyticsPage }