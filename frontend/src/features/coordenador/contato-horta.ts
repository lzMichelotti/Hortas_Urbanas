// Só conta resposta do coordenador: o pedido de rede aceita qualquer Wi-Fi sem
// Internet, inclusive o de casa, então "achou um Wi-Fi" não prova que saiu dele.
let conversouComAHorta = false

export function marcarContatoComAHorta() {
  conversouComAHorta = true
}

export function consumirContatoComAHorta(): boolean {
  const houve = conversouComAHorta
  conversouComAHorta = false
  return houve
}
