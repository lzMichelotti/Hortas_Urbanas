import { useEffect, useRef, useState } from "react"
import { useLocation } from "react-router"
import { Guia } from "@/components/guia"
import { consumirContatoComAHorta } from "./contato-horta"
import { Celular } from "./sprites"

const AREA_SENSORES = "/painel/sensores"

export function AvisoSaidaDaHorta() {
  const { pathname } = useLocation()
  const anterior = useRef(pathname)
  const [aberto, setAberto] = useState(false)

  useEffect(() => {
    const saiu = anterior.current.startsWith(AREA_SENSORES) && !pathname.startsWith(AREA_SENSORES)
    anterior.current = pathname
    if (saiu && consumirContatoComAHorta()) setAberto(true)
  }, [pathname])

  if (!aberto) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="hu-pop fixed inset-x-3 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-[1050] mx-auto flex max-w-md items-end gap-2"
    >
      <div className="flex shrink-0 items-end">
        <Guia humor="feliz" className="h-32 w-16 drop-shadow-[0_2px_0_rgba(0,0,0,.3)]" />
        <Celular className="hu-pulse -ml-2 mb-9 size-10" />
      </div>
      <div className="relative flex-1 rounded-xl border-4 border-[#5b3a1a] bg-hu-panel p-4 text-hu-text shadow-[0_4px_0_rgba(0,0,0,.3)] dark:border-[#2a1a0c]">
        <span
          aria-hidden
          className="absolute bottom-8 -left-2.5 size-4 rotate-45 border-b-4 border-l-4 border-[#5b3a1a] bg-hu-panel dark:border-[#2a1a0c]"
        />
        <p className="text-base leading-snug font-bold">
          Pronto! Quando você sair da horta, o celular volta sozinho para o seu Wi-Fi. 🌱
        </p>
        <p className="mt-2 text-base leading-snug">
          Se não voltar, abra o Wi-Fi do celular e escolha o da sua casa.
        </p>
        <button
          type="button"
          onClick={() => setAberto(false)}
          className="mt-3 flex min-h-11 w-full items-center justify-center rounded-xl border-2 border-[#5b3a1a] bg-hu-bright text-base font-bold text-hu-bg shadow-[0_3px_0_#5b3a1a] transition-transform active:translate-y-0.5 active:shadow-[0_1px_0_#5b3a1a] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-hu-bright/50"
        >
          Entendi
        </button>
      </div>
    </div>
  )
}
