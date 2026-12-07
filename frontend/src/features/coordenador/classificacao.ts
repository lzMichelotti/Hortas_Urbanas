import type {
  Alerta,
  ClasseSolo,
  EstadoArmazenamento,
  EstadoRtc,
  Hora,
  Leitura,
  ModoEnergia,
  NoCoordenador,
  StatusCoordenador,
} from "./tipos"

// Classes, modos e alertas vêm prontos do coordenador (API revisão 1.2): o app só traduz.
// Valor desconhecido (revisão mais nova que o app) nunca quebra a tela nem vira alarme:
// sai sem texto próprio e sem destaque.

function traduzir<T extends string>(mapa: Record<T, string>, valor: string | null | undefined): string | null {
  return valor != null && Object.prototype.hasOwnProperty.call(mapa, valor) ? mapa[valor as T] : null
}

const pct = (v: number) => `${Math.round(v)}%`

export function temProblema(estado: string): boolean {
  return estado === "erro" || estado === "fora_de_faixa"
}

const TEXTO_SOLO: Record<ClasseSolo, string> = {
  seco: "Solo seco",
  umido: "Solo úmido",
  muito_umido: "Solo muito úmido",
}

export function textoClasseSolo(l: Leitura): string | null {
  return traduzir(TEXTO_SOLO, l.solo_classe)
}

export function soloComProblema(l: Leitura): boolean {
  return temProblema(l.estados.solo) || l.solo_classe === "seco" || l.solo_classe === "muito_umido"
}

export function textoSolo(l: Leitura): string {
  const classe = textoClasseSolo(l)
  if (classe) return classe
  if (l.estados.solo === "erro") return "Sem resposta"
  if (l.estados.solo === "fora_de_faixa") return "Leitura estranha"
  // Firmware anterior à Etapa 9 (sem classe) ou classe nova que o app não conhece.
  if (l.solo_pct != null) return pct(l.solo_pct)
  if (l.estados.solo === "ok") return "Falta calibrar"
  return "—"
}

export function valorOuProblema(valor: number | null, estado: string, formatar: (v: number) => string): string {
  if (estado === "erro" || valor == null) return "Sem resposta"
  if (estado === "fora_de_faixa") return "Leitura estranha"
  return formatar(valor)
}

const TEXTO_BATERIA: Record<ModoEnergia, string> = {
  normal: "Bateria ok",
  economia: "Bateria fraca",
  critico: "Trocar bateria",
}

export function textoBateria(no: NoCoordenador): string | null {
  return traduzir(TEXTO_BATERIA, no.modo_energia)
}

export function bateriaFraca(no: NoCoordenador): boolean {
  return no.modo_energia === "economia" || no.modo_energia === "critico"
}

export type SituacaoNo = "funcionando" | "parado" | "sem_bateria"

// "Parado" é o alerta sem_comunicar do coordenador, cujo limite acompanha o período
// do nó em cada modo de bateria (45 min no normal, 3 h na economia).
export function situacaoNo(no: NoCoordenador, alertas: Alerta[] | undefined): SituacaoNo {
  const ativos = alertas?.filter((a) => a.mac === no.mac && a.estado === "ativo") ?? []
  if (ativos.some((a) => a.tipo === "no_sem_bateria")) return "sem_bateria"
  if (no.visto == null || ativos.some((a) => a.tipo === "sem_comunicar")) return "parado"
  return "funcionando"
}

const TITULO_ALERTA: Record<string, string> = {
  solo_seco: "Solo seco",
  solo_encharcado: "Solo encharcado",
  temperatura_alta: "Muito calor",
  temperatura_baixa: "Muito frio",
  bateria_baixa: "Bateria fraca",
  bateria_critica: "Trocar bateria",
  sem_comunicar: "Sensor parado",
  no_sem_bateria: "Sensor desligado: sem bateria",
  erro_sensor_ar: "Sensor do ar sem resposta",
  erro_sensor_solo: "Sensor do solo sem resposta",
  erro_sensor_alimentacao: "Sem leitura da bateria",
}

export function tituloAlerta(tipo: string): string {
  return traduzir(TITULO_ALERTA, tipo) ?? "Atenção nos sensores"
}

// Só "parado", "sem_resposta" e "hora_invalida" pedem manutenção (revisão 1.4, seção 4.1);
// "nao_lido" é o começo do boot.
const RTC_COM_PROBLEMA: readonly EstadoRtc[] = ["parado", "sem_resposta", "hora_invalida"]

export function relogioPrecisaManutencao(s: StatusCoordenador): boolean {
  const estado = s.hora.rtc?.estado
  return estado != null && (RTC_COM_PROBLEMA as readonly string[]).includes(estado)
}

const ARMAZENAMENTO_COM_PROBLEMA: readonly EstadoArmazenamento[] = [
  "formatado_no_boot",
  "espaco_baixo",
  "falhas_de_gravacao",
  "nao_montado",
]

export function memoriaComProblema(s: StatusCoordenador): boolean {
  return (ARMAZENAMENTO_COM_PROBLEMA as readonly string[]).includes(s.armazenamento.estado)
}

// Nó fora do cadastro: o coordenador manda o nome "desconhecido".
export function nomeDoSensor(nome: string, cadastrado = nome !== "desconhecido"): string {
  return cadastrado ? nome : "Sensor sem nome"
}

export function textoHa(s: number): string {
  if (s < 60) return "agora há pouco"
  if (s < 3600) return `há ${Math.floor(s / 60)} min`
  if (s < 86400) return `há ${Math.floor(s / 3600)} h`
  return `há ${Math.floor(s / 86400)} dias`
}

export function textoVisto(no: NoCoordenador): string {
  return no.visto == null ? "Sem notícia" : `Visto ${textoHa(no.visto.ha_s)}`
}

const HORA_LOCAL = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" })
const DIA = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit" })

// Só "valida" é afirmada como certa; "reconstruida" ou uma origem nova saem como aproximadas.
export function textoHoraLeitura(hora: Hora): string {
  if (hora.origem === "sem_hora" || hora.utc == null) return "hora desconhecida"
  const hhmm = HORA_LOCAL.format(new Date(hora.utc))
  return hora.origem === "valida" ? `leitura das ${hhmm}` : `leitura das ${hhmm} (hora aproximada)`
}

export function textoDiaEHora(hora: Hora | null): string | null {
  if (hora == null || hora.origem === "sem_hora" || hora.utc == null) return null
  const d = new Date(hora.utc)
  return `${DIA.format(d)} às ${HORA_LOCAL.format(d)}`
}
