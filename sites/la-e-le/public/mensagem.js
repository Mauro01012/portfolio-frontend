export const destino = 'https://wa.me/'
export function diaLocal(agora = new Date()) {
  const partes = Object.fromEntries(
    new Intl.DateTimeFormat('pt-BR', {
      timeZone: 'America/Sao_Paulo',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    })
      .formatToParts(agora)
      .map((p) => [p.type, p.value]),
  )
  return [partes.year, partes.month, partes.day].join('-')
}
export function validar(dados, hoje = diaLocal()) {
  const erros = {}
  const pessoas = dados.pessoas?.trim()
  if (pessoas && (!/^\d+$/.test(pessoas) || Number(pessoas) < 1))
    erros.pessoas = 'Use um número inteiro maior que zero.'
  const d = dados.data
  if (d) {
    const data = new Date(d + 'T12:00:00Z')
    if (
      !/^\d{4}-\d\d-\d\d$/.test(d) ||
      isNaN(data.getTime()) ||
      data.toISOString().slice(0, 10) !== d
    )
      erros.data = 'Informe uma data válida.'
    else if (d < hoje) erros.data = 'Escolha hoje ou uma data futura.'
  }
  return erros
}
export function linkDoPedido(dados) {
  const nome = dados.nome?.trim()
  const oi = 'Olá, La&Le!' + (nome ? ' Meu nome é ' + nome + '.' : '')
  const linhas = [
    dados.tipo && 'Evento: ' + dados.tipo,
    dados.data &&
      'Data: ' +
        new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC' }).format(
          new Date(dados.data + 'T12:00:00Z'),
        ),
    dados.pessoas?.trim() && 'Convidados: ' + Number(dados.pessoas),
    dados.turno && 'Período: ' + dados.turno,
    dados.obs?.trim() && 'Observações: ' + dados.obs.trim(),
    dados.visita && 'Também gostaria de combinar uma visita ao salão.',
  ].filter(Boolean)
  const mensagem = [
    oi,
    'Gostaria de pedir um orçamento para a locação do salão.',
    linhas.join('\n'),
    dados.data
      ? 'Vocês têm disponibilidade nessa data? Quais são os valores e o que está incluso?'
      : 'Quais são as datas disponíveis, os valores e o que está incluso?',
  ]
    .filter(Boolean)
    .join('\n\n')
  const destinoFinal = new URL(destino)
  destinoFinal.searchParams.set('text', mensagem)
  return destinoFinal.href
}
