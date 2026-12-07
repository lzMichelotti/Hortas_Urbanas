import { cn } from "@/lib/utils"
import {
  bateriaFraca,
  nomeDoSensor,
  soloComProblema,
  temProblema,
  textoBateria,
  textoClasseSolo,
  textoHoraLeitura,
  textoSolo,
  textoVisto,
  valorOuProblema,
  type SituacaoNo,
} from "./classificacao"
import { Etiqueta, Linha, Linhas, QuadroSensor } from "./quadro"
import { Bateria, Gota, Relogio, Solo, Termometro } from "./sprites"
import type { NoCoordenador } from "./tipos"

const grau = (v: number) => `${v.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} °C`
const pct = (v: number) => `${Math.round(v)}%`

const TEXTO_SITUACAO: Record<SituacaoNo, string> = {
  funcionando: "Funcionando",
  parado: "Parado",
  sem_bateria: "Sem bateria",
}

export function CartaoNo({ no, situacao }: { no: NoCoordenador; situacao: SituacaoNo }) {
  const parado = situacao !== "funcionando"
  const l = no.ultima_leitura
  const bateria = textoBateria(no)
  const fraca = bateriaFraca(no)
  const arSemResposta = l != null && l.estados.temperatura === "erro" && l.estados.umidade_ar === "erro"

  return (
    <QuadroSensor
      titulo={nomeDoSensor(no.nome, no.cadastrado)}
      etiqueta={<Etiqueta atencao={parado}>{TEXTO_SITUACAO[situacao]}</Etiqueta>}
    >
      {l == null ? (
        <p className="px-4 py-4 text-base text-hu-muted">Ainda não mandou nenhuma leitura.</p>
      ) : (
        <Linhas>
          {arSemResposta ? (
            <Linha icone={<Termometro />} rotulo="Sensor do ar" atencao>
              Sem resposta
            </Linha>
          ) : (
            <>
              <Linha icone={<Termometro />} rotulo="Temperatura" atencao={temProblema(l.estados.temperatura)}>
                {valorOuProblema(l.temperatura_c, l.estados.temperatura, grau)}
              </Linha>
              <Linha icone={<Gota />} rotulo="Umidade do ar" atencao={temProblema(l.estados.umidade_ar)}>
                {valorOuProblema(l.umidade_ar_pct, l.estados.umidade_ar, pct)}
              </Linha>
            </>
          )}
          <Linha
            icone={<Solo />}
            rotulo="Umidade do solo"
            atencao={soloComProblema(l)}
            detalhe={textoClasseSolo(l) && l.solo_pct != null ? pct(l.solo_pct) : undefined}
          >
            {textoSolo(l)}
          </Linha>
        </Linhas>
      )}

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t-2 border-dashed border-hu-soft bg-hu-bg/60 px-4 py-2.5 text-sm text-hu-muted">
        <span className={cn("flex items-center gap-1.5", parado && "font-bold text-amber-700 dark:text-amber-400")}>
          <Relogio className="size-5 drop-shadow-none" />
          {textoVisto(no)}
          {l && ` · ${textoHoraLeitura(l.hora)}`}
        </span>
        {bateria && (
          <span className={cn("flex items-center gap-1.5", fraca && "font-bold text-amber-700 dark:text-amber-400")}>
            <Bateria
              nivel={no.modo_energia === "critico" ? 0 : fraca ? 1 : 3}
              className="size-5 drop-shadow-none"
            />
            {bateria}
          </span>
        )}
      </div>
    </QuadroSensor>
  )
}
