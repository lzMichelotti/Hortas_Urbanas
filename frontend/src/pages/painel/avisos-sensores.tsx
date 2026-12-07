import { BellRing, CircleCheck } from "lucide-react"
import { Aviso, EstadoVazio } from "@/components/feedback"
import { Voltar } from "@/components/voltar"
import { nomeDoSensor, textoDiaEHora, textoHa, tituloAlerta } from "@/features/coordenador/classificacao"
import { coordenadorDisponivel } from "@/features/coordenador/disponivel"
import { PlacaConectar, PlacaProcurando } from "@/features/coordenador/placa"
import type { Alerta } from "@/features/coordenador/tipos"
import { useAlertasCoordenador, useWifiDaHorta } from "@/features/coordenador/use-coordenador"
import { cn } from "@/lib/utils"

export function AvisosSensoresPage() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5 pb-4">
      <Voltar to="/painel/sensores" />
      {coordenadorDisponivel ? (
        <Avisos />
      ) : (
        <Aviso variante="info">Os sensores da horta só funcionam no aplicativo do celular.</Aviso>
      )}
    </div>
  )
}

function Avisos() {
  const { wifi, procurarDeNovo, abrirWifi } = useWifiDaHorta()
  const naRede = wifi === "com_wifi"
  const alertas = useAlertasCoordenador(naRede)

  if (alertas.data && !alertas.isError) {
    // Estado desconhecido fica entre os ativos: some da tela só o que já se resolveu.
    const resolvidos = alertas.data.filter((a) => a.estado === "resolvido")
    const ativos = alertas.data.filter((a) => a.estado !== "resolvido")
    return (
      <>
        {ativos.length === 0 ? (
          <EstadoVazio ilustracao="/personagem-cachorro.webp">
            Nenhum aviso por enquanto. A horta está tranquila! 🐾
          </EstadoVazio>
        ) : (
          <ListaAlertas alertas={ativos} />
        )}
        {resolvidos.length > 0 && (
          <section className="flex flex-col gap-3">
            <h2 className="text-base font-bold text-hu-text">Já resolvidos</h2>
            <ListaAlertas alertas={resolvidos} />
          </section>
        )}
      </>
    )
  }

  if (wifi === "procurando" || (naRede && !alertas.isError)) return <PlacaProcurando />

  return (
    <PlacaConectar
      aoConectar={() => void abrirWifi()}
      aoJaConectei={() => void (wifi === "sem_wifi" ? procurarDeNovo() : alertas.refetch())}
    />
  )
}

function ListaAlertas({ alertas }: { alertas: Alerta[] }) {
  return (
    <ul className="flex flex-col gap-3">
      {alertas.map((a) => (
        <ItemAlerta key={`${a.tipo}-${a.mac}-${a.estado}`} alerta={a} />
      ))}
    </ul>
  )
}

function quando(a: Alerta): string | null {
  if (a.estado === "resolvido") {
    const fim = textoDiaEHora(a.fim)
    return fim ? `Resolvido em ${fim}` : "Resolvido"
  }
  if (a.ha_s != null) return `Desde ${textoHa(a.ha_s)}`
  const desde = textoDiaEHora(a.desde)
  return desde ? `Desde ${desde}` : null
}

function ItemAlerta({ alerta }: { alerta: Alerta }) {
  const ativo = alerta.estado !== "resolvido"
  const Icone = ativo ? BellRing : CircleCheck
  const detalhe = [nomeDoSensor(alerta.nome), quando(alerta)].filter(Boolean).join(" · ")
  return (
    <li
      className={cn(
        "flex items-center gap-3 rounded-2xl border-2 bg-hu-panel p-4 text-hu-text",
        ativo ? "border-amber-500" : "border-hu-soft",
      )}
    >
      <Icone className={cn("size-8 shrink-0", ativo ? "text-amber-500" : "text-hu-bright")} aria-hidden />
      <div className="flex flex-col">
        <span className="text-base font-bold">{tituloAlerta(alerta.tipo)}</span>
        <span className="text-sm text-hu-muted">{detalhe}</span>
      </div>
    </li>
  )
}
