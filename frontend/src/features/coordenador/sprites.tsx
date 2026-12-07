import { cn } from "@/lib/utils"

// Sprites 16×16 no mesmo traço da Plantinha: SVG com crispEdges, sem arquivo de imagem.
type Px = [x: number, y: number, w: number, h: number, cor: string]

function faixas(cor: string, linhas: [y: number, x0: number, x1: number][]): Px[] {
  return linhas.map(([y, x0, x1]) => [x0, y, x1 - x0 + 1, 1, cor])
}

function Sprite({ px, className }: { px: Px[]; className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      aria-hidden
      className={cn("size-9 shrink-0 drop-shadow-[0_2px_0_rgba(0,0,0,.25)]", className)}
    >
      {px.map(([x, y, w, h, cor], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} style={{ fill: cor }} />
      ))}
    </svg>
  )
}

// No tema escuro o contorno clareia (index.css), senão some no fundo do painel.
const ESCURO = "var(--hu-contorno-sprite)"
const BRANCO = "#ffffff"

const TERMOMETRO: Px[] = [
  [6, 1, 4, 10, ESCURO],
  [5, 10, 6, 5, ESCURO],
  [4, 11, 8, 3, ESCURO],
  [7, 2, 2, 8, BRANCO],
  [7, 6, 2, 5, "#e63946"],
  [6, 10, 4, 1, "#e63946"],
  [5, 11, 6, 3, "#e63946"],
  [6, 11, 1, 1, "#ff9b9b"],
  [10, 3, 1, 1, ESCURO],
  [10, 5, 1, 1, ESCURO],
  [10, 7, 1, 1, ESCURO],
]

const GOTA: Px[] = [
  ...faixas("#3a86ff", [
    [1, 7, 8], [2, 7, 8], [3, 6, 9], [4, 6, 9], [5, 5, 10], [6, 4, 11], [7, 4, 11],
    [8, 3, 12], [9, 3, 12], [10, 3, 12], [11, 3, 12], [12, 4, 11], [13, 5, 10], [14, 6, 9],
  ]),
  [11, 9, 1, 3, "#1f5fbf"],
  [10, 12, 1, 1, "#1f5fbf"],
  [6, 14, 4, 1, "#1f5fbf"],
  [5, 8, 1, 3, "#cfe3ff"],
  [6, 6, 1, 2, "#cfe3ff"],
]

const SOLO: Px[] = [
  [1, 10, 14, 5, "#8a5a2b"],
  [1, 10, 14, 1, "#6b4420"],
  [3, 12, 1, 1, "#5b3a1a"],
  [7, 13, 1, 1, "#5b3a1a"],
  [11, 12, 1, 1, "#5b3a1a"],
  [13, 14, 1, 1, "#5b3a1a"],
  [7, 6, 2, 4, "#2e8b57"],
  [4, 5, 3, 2, "#4ccc6f"],
  [9, 5, 3, 2, "#4ccc6f"],
  [6, 3, 4, 2, "#4ccc6f"],
]

const RELOGIO: Px[] = [
  ...faixas(ESCURO, [
    [1, 6, 9], [2, 4, 11], [3, 3, 12], [4, 2, 13], [5, 1, 14], [6, 1, 14], [7, 1, 14],
    [8, 1, 14], [9, 1, 14], [10, 1, 14], [11, 2, 13], [12, 3, 12], [13, 4, 11], [14, 6, 9],
  ]),
  ...faixas(BRANCO, [
    [2, 6, 9], [3, 4, 11], [4, 3, 12], [5, 2, 13], [6, 2, 13], [7, 2, 13], [8, 2, 13],
    [9, 2, 13], [10, 2, 13], [11, 3, 12], [12, 4, 11], [13, 6, 9],
  ]),
  [7, 4, 2, 5, ESCURO],
  [9, 7, 3, 2, ESCURO],
]

const CAIXOTE: Px[] = [
  [2, 3, 12, 11, "#5b3a1a"],
  [3, 4, 10, 9, "#a8703f"],
  [3, 4, 10, 1, "#c08a55"],
  [3, 8, 10, 1, "#5b3a1a"],
  [4, 5, 1, 1, "#3f2810"],
  [11, 5, 1, 1, "#3f2810"],
  [4, 10, 1, 1, "#3f2810"],
  [11, 10, 1, 1, "#3f2810"],
]

const PRANCHETA: Px[] = [
  [3, 2, 10, 13, "#8a5a2b"],
  [4, 4, 8, 10, BRANCO],
  [6, 1, 4, 3, "#6d7c6d"],
  [5, 6, 6, 1, "#9fb3a2"],
  [5, 8, 6, 1, "#9fb3a2"],
  [5, 10, 6, 1, "#9fb3a2"],
  [5, 12, 4, 1, "#9fb3a2"],
]

const SINO: Px[] = [
  [7, 2, 2, 1, "#a06a00"],
  ...faixas("#d4940a", [[3, 6, 9], [4, 5, 10], [5, 4, 11], [6, 4, 11], [7, 4, 11], [8, 4, 11], [9, 4, 11], [10, 3, 12]]),
  [2, 11, 12, 1, "#a06a00"],
  [7, 12, 2, 2, "#a06a00"],
  [5, 5, 1, 3, "#ffe08a"],
]

const CERTO: Px[] = [
  [2, 7, 2, 3, "#2e7d32"],
  [4, 9, 2, 3, "#2e7d32"],
  [6, 11, 2, 3, "#2e7d32"],
  [8, 9, 2, 3, "#2e7d32"],
  [10, 7, 2, 3, "#2e7d32"],
  [12, 5, 2, 3, "#2e7d32"],
]

const CELULAR: Px[] = [
  [4, 1, 8, 14, ESCURO],
  [5, 3, 6, 9, "#bfe3f6"],
  [7, 13, 2, 1, "#9fb3a2"],
  [5, 5, 6, 1, "#2e7d32"],
  [6, 7, 4, 1, "#2e7d32"],
  [7, 9, 2, 1, "#2e7d32"],
]

type PropsSprite = { className?: string }

export const Termometro = (p: PropsSprite) => <Sprite px={TERMOMETRO} {...p} />
export const Gota = (p: PropsSprite) => <Sprite px={GOTA} {...p} />
export const Solo = (p: PropsSprite) => <Sprite px={SOLO} {...p} />
export const Relogio = (p: PropsSprite) => <Sprite px={RELOGIO} {...p} />
export const Caixote = (p: PropsSprite) => <Sprite px={CAIXOTE} {...p} />
export const Prancheta = (p: PropsSprite) => <Sprite px={PRANCHETA} {...p} />
export const Sino = (p: PropsSprite) => <Sprite px={SINO} {...p} />
export const Certo = (p: PropsSprite) => <Sprite px={CERTO} {...p} />
export const Celular = (p: PropsSprite) => <Sprite px={CELULAR} {...p} />

export function Bateria({ nivel, className }: { nivel: 0 | 1 | 3; className?: string }) {
  const cor = nivel === 3 ? "#2e7d32" : "#d97706"
  const barras: Px[] = [3, 6, 9].slice(0, nivel).map((x) => [x, 7, 2, 3, cor])
  return (
    <Sprite
      className={className}
      px={[[1, 5, 12, 7, ESCURO], [13, 7, 2, 3, ESCURO], [2, 6, 10, 5, BRANCO], ...barras]}
    />
  )
}
