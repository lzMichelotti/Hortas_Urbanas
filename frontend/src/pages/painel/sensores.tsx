import { Bell, History } from "lucide-react"
import { Aviso } from "@/components/feedback"
import { FalaDaGuia } from "@/components/guia"
import { Voltar } from "@/components/voltar"
import { Atalho } from "@/features/admin/blocos"
import { CartaoNo } from "@/features/coordenador/cartao-no"
import { CartaoSincronia, ROTA_HISTORICO } from "@/features/coordenador/cartao-sincronia"
import {
  memoriaComProblema,
  relogioPrecisaManutencao,
  situacaoNo,
  temProblema,
  type SituacaoNo,
} from "@/features/coordenador/classificacao"
import { coordenadorDisponivel } from "@/features/coordenador/disponivel"
import { PlacaConectar, PlacaProcurando } from "@/features/coordenador/placa"
import { BarraBlocos, Linha, Linhas, QuadroSensor } from "@/features/coordenador/quadro"
import { Caixote, Prancheta, Relogio } from "@/features/coordenador/sprites"
import { IndicadorPuxar } from "@/features/coordenador/puxar"
import { usePuxarParaAtualizar } from "@/features/coordenador/use-puxar"
import type { NoCoordenador, StatusCoordenador } from "@/features/coordenador/tipos"
import {
  useAlertasCoordenador,
  useNosCoordenador,
  useStatusCoordenador,
  useWifiDaHorta,
} from "@/features/coordenador/use-coordenador"
import { useSincronia } from "@/features/coordenador/use-sincronia"
import { plural } from "@/lib/utils"

function veredito(
  nos: NoCoordenador[],
  situacoes: SituacaoNo[],
  avisos: number,
  s: StatusCoordenador | undefined,
): string {
  if (nos.length === 0) return "Nenhum sensor mandou leitura ainda."
  // Em campo há um nó só: "O sensor está parado" em vez de "1 sensor está parado".
  const um = nos.length === 1
  const quantos = (n: number, singular: string, varios: string) =>
    um ? `O sensor ${singular}` : plural(n, `sensor ${singular}`, `sensores ${varios}`)
  const osSensores = um ? "O sensor está bem" : "Os sensores estão bem"

  const semBateria = situacoes.filter((x) => x === "sem_bateria").length
  if (semBateria > 0) return `${quantos(semBateria, "ficou sem bateria", "ficaram sem bateria")}.`
  const parados = situacoes.filter((x) => x === "parado").length
  if (parados > 0) return `${quantos(parados, "está parado", "estão parados")}.`
  const comProblema = nos.filter((n) => {
    const e = n.ultima_leitura?.estados
    return e != null && (temProblema(e.temperatura) || temProblema(e.umidade_ar) || temProblema(e.solo))
  }).length
  if (comProblema > 0) return `${quantos(comProblema, "precisa de atenção", "precisam de atenção")}.`
  if (avisos > 0) return `${osSensores}. Veja ${avisos === 1 ? "o aviso" : "os avisos"} da horta.`
  if (s && !s.hora.valida) return `${osSensores}, mas o relógio da central está errado.`
  if (s && relogioPrecisaManutencao(s)) return `${osSensores}, mas o relógio da central precisa de conserto.`
  return um ? "Tudo certo com o sensor! 🌱" : "Tudo certo com os sensores! 🌱"
}

export function SensoresPage() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5 pb-4">
      <Voltar />
      <h1 className="font-pixel text-sm text-hu-bright">Sensores da horta</h1>
      {coordenadorDisponivel ? (
        <Sensores />
      ) : (
        <Aviso variante="info">Os sensores da horta só funcionam no aplicativo do celular.</Aviso>
      )}
    </div>
  )
}

function Sensores() {
  const { wifi, procurarDeNovo, abrirWifi } = useWifiDaHorta()
  const naRede = wifi === "com_wifi"
  const nos = useNosCoordenador(naRede)
  const status = useStatusCoordenador(naRede)
  const alertas = useAlertasCoordenador(naRede)
  // Sem Wi-Fi a consulta fica desligada e guarda os dados velhos: não contam como contato.
  const emContato = naRede && Boolean(nos.data) && !nos.isError
  const { estado, sincronizarAgora } = useSincronia(emContato ? nos.dataUpdatedAt : 0)
  const { gestos, puxada, atualizando } = usePuxarParaAtualizar(() =>
    Promise.all([nos.refetch(), status.refetch(), alertas.refetch(), sincronizarAgora()]),
  )

  // Perdeu o contato: volta para a placa em vez de mostrar números velhos com um alerta.
  if (nos.data && emContato) {
    const situacoes = nos.data.map((no) => situacaoNo(no, alertas.data))
    const avisos = nos.data.reduce((soma, no) => soma + (no.alertas_ativos ?? 0), 0)
    return (
      <div {...gestos} className="flex flex-col gap-4">
        <IndicadorPuxar puxada={puxada} atualizando={atualizando} />
        <FalaDaGuia>{veredito(nos.data, situacoes, avisos, status.data)}</FalaDaGuia>
        <CartaoSincronia estado={estado} />
        {nos.data.map((no, i) => (
          <CartaoNo key={no.mac} no={no} situacao={situacoes[i]} />
        ))}
        <Atalho para="/painel/sensores/avisos" icone={Bell}>
          {avisos > 0 ? `Avisos dos sensores (${avisos})` : "Avisos dos sensores"}
        </Atalho>
        {status.data && <Central s={status.data} />}
      </div>
    )
  }

  if (wifi === "procurando" || (naRede && !nos.isError)) return <PlacaProcurando />

  return (
    <>
      <PlacaConectar
        aoConectar={() => void abrirWifi()}
        aoJaConectei={() => void (wifi === "sem_wifi" ? procurarDeNovo() : nos.refetch())}
      />
      {/* O histórico guardado não depende de conexão nenhuma. */}
      <Atalho para={ROTA_HISTORICO} icone={History}>
        Ver o histórico guardado no celular
      </Atalho>
    </>
  )
}

function Central({ s }: { s: StatusCoordenador }) {
  const usado = s.armazenamento.total_kb > 0 ? Math.round((s.armazenamento.usado_kb / s.armazenamento.total_kb) * 100) : 0
  const memoriaOk = !memoriaComProblema(s)
  const relogioOk = s.hora.valida && !relogioPrecisaManutencao(s)
  return (
    <div className="mt-2 flex flex-col gap-3">
      <QuadroSensor titulo="Central da horta">
        <Linhas>
          <Linha icone={<Relogio />} rotulo="Relógio" atencao={!relogioOk}>
            {!s.hora.valida ? "Errado" : relogioOk ? "Certo" : "Precisa de conserto"}
          </Linha>
          <Linha
            icone={<Caixote />}
            rotulo="Memória"
            atencao={!memoriaOk}
            detalhe={<BarraBlocos pct={usado} atencao={!memoriaOk} className="mt-1 w-28" />}
          >
            {usado}% usada
          </Linha>
          <Linha icone={<Prancheta />} rotulo="Leituras guardadas">
            {s.armazenamento.registros.toLocaleString("pt-BR")}
          </Linha>
        </Linhas>
      </QuadroSensor>
      {s.hora.valida && !relogioOk && (
        <Aviso variante="info">
          A hora está certa agora, mas o relógio da central precisa de conserto (pilha ou fio). Se faltar
          energia, a hora pode se perder.
        </Aviso>
      )}
    </div>
  )
}
