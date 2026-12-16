// Na demonstração, a pessoa escolhe o contato no WhatsApp.
export const numero = ''
export const fotos = [
  {
    id: 'salao',
    titulo: 'Salão à luz de velas',
    alt: 'Lustres, mesas com orquídeas brancas e luzes suspensas entre folhagens',
    ideia: 'Luzes suspensas, flores claras e mesas à luz de velas',
  },
  {
    id: 'festa',
    titulo: 'Festa em tons de rosa',
    alt: 'Bolo e doces entre arranjos de flores cor-de-rosa',
    ideia: 'Mesa de bolo com arranjos em tons de rosa',
  },
  {
    id: 'brinde',
    titulo: 'Hora do brinde',
    alt: 'Convidados brindam com taças sob luzes douradas',
    ideia: 'Brinde com os convidados sob luzes douradas',
  },
  {
    id: 'corporativo',
    titulo: 'Encontro corporativo',
    alt: 'Palco com duas poltronas e iluminação azul diante de mesas redondas',
    ideia: 'Palco iluminado em azul, poltronas e mesas redondas',
    tipo: 'Evento corporativo',
  },
  {
    id: 'mesa',
    titulo: 'Mesa em flor',
    alt: 'Guardanapos em linho, cristais e rosas brancas sob luz natural',
    ideia: 'Mesa posta com linho, taças de cristal e flores brancas',
  },
  {
    id: 'casamento',
    titulo: 'Primeira dança',
    alt: 'Noivos dançando sob luzes suspensas',
    ideia: 'Pista de dança com luzes suspensas para a primeira dança',
    tipo: 'Casamento',
  },
]
export const ocasioes = [
  {
    nome: 'Casamentos',
    tipo: 'Casamento',
    id: 'casamento',
    texto:
      'Do primeiro brinde à última música, planeje a recepção com espaço para o jantar e a pista de dança.',
  },
  {
    nome: 'Festas de 15 anos',
    tipo: 'Festa de 15 anos',
    id: 'festa',
    texto:
      'Pense na entrada da debutante, no lugar da valsa e na mesa de doces. Conte como você imagina a festa.',
  },
  {
    nome: 'Aniversários',
    tipo: 'Aniversário',
    id: 'brinde',
    texto:
      'Um almoço com a família ou uma noite de festa entre amigos. Escolha o horário e conte quantas pessoas quer reunir.',
  },
  {
    nome: 'Eventos corporativos',
    tipo: 'Evento corporativo',
    id: 'corporativo',
    texto:
      'Para um encontro de equipe ou uma confraternização, indique se precisa de uma área para apresentações.',
  },
]
export function hoje(instante = new Date()) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Bahia' }).format(instante)
}
export function pedido({ nome, tipo, pessoas, data, periodo, notas } = {}, visita = false, ref = null) {
  const msg = [
    `Olá, equipe do Adez!${nome?.trim() ? ` Meu nome é ${nome.trim()}.` : ''}`,
    visita
      ? 'Gostaria de agendar uma visita ao espaço.'
      : 'Gostaria de solicitar um orçamento para meu evento.',
    '',
  ]
  if (!visita) {
    msg.push(`Evento: ${tipo || 'A definir'}`, `Convidados: ${pessoas || 'A definir'}`)
  }
  const dia = data
    ? new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC' }).format(new Date(`${data}T00:00:00Z`))
    : 'A combinar'
  msg.push(
    `${visita ? 'Data sugerida para a visita' : 'Data do evento'}: ${dia}`,
    `Período: ${periodo || 'A combinar'}`,
  )
  if (!visita && ref) msg.push(`Inspiração: ${ref.ideia}.`)
  if (notas?.trim()) msg.push(`Observações: ${notas.trim()}`)
  msg.push(
    '',
    visita
      ? 'Quais horários estão disponíveis?'
      : 'Podem me informar os valores e as datas disponíveis?',
  )
  return `https://wa.me/${numero}?text=${encodeURIComponent(msg.join('\n'))}`
}
