import { Aviso, EstadoVazio } from "@/components/feedback"
import { Voltar } from "@/components/voltar"
import { nomeDoSensor, textoDiaEHora, textoHa, tituloAlerta } from "@/features/coordenador/classificacao"
import { coordenadorDisponivel } from "@/features/coordenador/disponivel"
import { PlacaConectar, PlacaProcurando } from "@/features/coordenador/placa"
import { Certo, Sino } from "@/features/coordenador/sprites"
import type { Alerta } from "@/features/coordenador/tipos"
import { useAlertasCoordenador, useWifiDaHorta } from "@/features/coordenador/use-coordenador"
import { cn } from "@/lib/utils"

export function AvisosSensoresPage() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5 pb-4">
      <Voltar to="/painel/sensores" />
      <h1 className="font-pixel text-sm text-hu-bright">Avisos dos sensores</h1>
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
            <h2 className="font-pixel text-xs text-hu-muted">Já resolvidos</h2>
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
  const Icone = ativo ? Sino : Certo
  const detalhe = [nomeDoSensor(alerta.nome), quando(alerta)].filter(Boolean).join(" · ")
  return (
    <li
      className={cn(
        "flex items-center gap-3 rounded-md border-2 bg-hu-panel p-4 text-hu-text",
        ativo
          ? "border-[#5b3a1a] border-l-8 border-l-amber-500 shadow-[0_3px_0_#5b3a1a] dark:border-[#2a1a0c] dark:border-l-amber-500"
          : "border-hu-soft",
      )}
    >
      <Icone />
      <div className="flex flex-col">
        <span className="text-base font-bold">{tituloAlerta(alerta.tipo)}</span>
        <span className="text-sm text-hu-muted">{detalhe}</span>
      </div>
    </li>
  )
}
