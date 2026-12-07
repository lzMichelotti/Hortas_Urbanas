// Formatos de docs/api-coordenador.md (API v1). Só o que o app usa.

// Valores que o coordenador pode ganhar numa revisão nova da API (v1 só acrescenta).
// O "string & {}" mantém o autocompletar dos conhecidos e obriga o código a tratar
// um valor desconhecido de forma neutra, em vez de quebrar a tela.
export type Aberto<T extends string> = T | (string & {})

export type OrigemHora = "valida" | "reconstruida" | "sem_hora"
export type EstadoSensor = "ok" | "erro" | "fora_de_faixa"
export type ClasseSolo = "seco" | "umido" | "muito_umido"
export type ModoEnergia = "normal" | "economia" | "critico"
export type EstadoRtc = "ok" | "parado" | "sem_resposta" | "hora_invalida" | "nao_lido"
export type EstadoArmazenamento = "ok" | "formatado_no_boot" | "espaco_baixo" | "falhas_de_gravacao" | "nao_montado"

export interface Hora {
  utc: string | null
  origem: Aberto<OrigemHora>
}

export interface StatusCoordenador {
  // Revisão 1.1: chave de uma leitura fora do coordenador = (coordenador, geracao, id).
  coordenador: string
  firmware: string
  protocolo: number
  api: number
  boot: number
  uptime_s: number
  hora: {
    utc: string | null
    valida: boolean
    fonte: Aberto<"rtc" | "manual" | "herdada" | "nenhuma">
    // Revisão 1.4 (DS3231); ausente em firmware anterior.
    rtc?: { estado: Aberto<EstadoRtc> } | null
  }
  armazenamento: {
    estado: Aberto<EstadoArmazenamento>
    geracao: string | null
    total_kb: number
    usado_kb: number
    registros: number
    mais_antigo_utc: string | null
  }
  rede: { canal: number; clientes: number }
  escrita_habilitada: boolean
}

export interface Leitura {
  mac: string
  nome: string
  hora: Hora
  idade_s: number
  temperatura_c: number | null
  umidade_ar_pct: number | null
  solo_mv: number | null
  solo_pct: number | null
  alimentacao_mv: number | null
  estados: {
    temperatura: Aberto<EstadoSensor>
    umidade_ar: Aberto<EstadoSensor>
    solo: Aberto<EstadoSensor>
    alimentacao: Aberto<EstadoSensor>
  }
  // Revisão 1.2. Ausente nas leituras guardadas antes dela e em firmware anterior à Etapa 9.
  solo_classe?: Aberto<ClasseSolo> | null
}

export interface LeituraHistorico extends Leitura {
  id: number
  rssi_dbm: number | null
  no_boot: number
  no_seq: number
  perdidos_antes: number
}

export interface PaginaLeituras {
  leituras: LeituraHistorico[]
  proximo_cursor: number | null
  fim: boolean
  cursor_rotacionado: boolean
}

export interface NoCoordenador {
  mac: string
  nome: string
  cadastrado: boolean
  visto: { ha_s: number } | null
  bateria_mv: number | null
  ultima_leitura: Leitura | null
  // Revisão 1.2 (opcionais para firmware anterior à Etapa 9).
  modo_energia?: Aberto<ModoEnergia> | null
  alertas_ativos?: number
}

export interface Alerta {
  tipo: string
  mac: string
  nome: string
  estado: Aberto<"ativo" | "resolvido">
  desde: Hora
  ha_s: number | null
  fim: Hora | null
  valor: number | null
  limiar: number | null
  unidade: Aberto<"pct" | "c" | "mv" | "s"> | null
}

export interface ErroApiCoordenador {
  erro: { codigo: string; campo?: string; mensagem: string }
}
