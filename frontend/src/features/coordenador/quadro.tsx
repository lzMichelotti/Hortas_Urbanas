import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

const PREGO = "absolute size-1 bg-[#3f2810]"

// Mesma madeira do QuadroMenu e da Plaquinha, para os sensores parecerem parte da horta.
export function QuadroSensor({
  titulo,
  icone,
  etiqueta,
  children,
}: {
  titulo: ReactNode
  icone?: ReactNode
  etiqueta?: ReactNode
  children: ReactNode
}) {
  return (
    <section className="overflow-hidden rounded-md border-4 border-[#5b3a1a] bg-hu-panel text-hu-text shadow-[0_4px_0_rgba(0,0,0,.25)] dark:border-[#2a1a0c]">
      <header className="relative flex min-h-12 items-center gap-3 bg-[#8a5a2b] px-4 py-2 dark:bg-[#553519]">
        <span aria-hidden className={`${PREGO} top-1 left-1`} />
        <span aria-hidden className={`${PREGO} top-1 right-1`} />
        {icone}
        <h2 className="min-w-0 flex-1 truncate font-pixel text-xs leading-relaxed text-[#ffe8c2]">{titulo}</h2>
        {etiqueta}
      </header>
      {children}
    </section>
  )
}

export function Etiqueta({ atencao, children }: { atencao: boolean; children: ReactNode }) {
  return (
    <span
      className={cn(
        "shrink-0 rounded-[3px] border-2 px-2 py-0.5 text-sm font-bold",
        atencao ? "border-[#7a4a00] bg-amber-400 text-[#3f2810]" : "border-[#1b4d1f] bg-hu-bright text-hu-bg",
      )}
    >
      {children}
    </span>
  )
}

export function Linhas({ children }: { children: ReactNode }) {
  return <ul className="divide-y-2 divide-dashed divide-hu-soft">{children}</ul>
}

export function Linha({
  icone,
  rotulo,
  atencao = false,
  detalhe,
  children,
}: {
  icone: ReactNode
  rotulo: string
  atencao?: boolean
  detalhe?: ReactNode
  children: ReactNode
}) {
  return (
    <li className="flex items-center gap-3 px-4 py-3">
      {icone}
      <span className="min-w-0 flex-1 text-base">{rotulo}</span>
      <span className="flex shrink-0 flex-col items-end text-right">
        <span
          className={cn("text-lg font-bold leading-tight", atencao && "text-amber-700 dark:text-amber-400")}
        >
          {children}
        </span>
        {detalhe && <span className="text-sm text-hu-muted">{detalhe}</span>}
      </span>
    </li>
  )
}

// Barra em blocos, como a "barra de vida" de um jogo.
export function BarraBlocos({
  pct,
  atencao = false,
  blocos = 10,
  className,
}: {
  pct: number
  atencao?: boolean
  blocos?: number
  className?: string
}) {
  const cheios = pct > 0 ? Math.max(1, Math.round((pct / 100) * blocos)) : 0
  return (
    <span aria-hidden className={cn("flex gap-0.5 border-2 border-[#5b3a1a] bg-[#5b3a1a] p-0.5", className)}>
      {Array.from({ length: blocos }, (_, i) => (
        <span
          key={i}
          className={cn(
            "h-3 flex-1 transition-colors",
            i < cheios ? (atencao ? "bg-amber-400" : "bg-hu-bright") : "bg-hu-soft",
          )}
        />
      ))}
    </span>
  )
}
