export const whatsapp = 'https://wa.me/'
export function hoje(agora = new Date()) {
  const partes = new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(agora)
  const ler = (nome) => partes.find((p) => p.type === nome).value
  return [ler('year'), ler('month'), ler('day')].join('-')
}

function dataBR(iso) {
  return new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC' }).format(new Date(iso + 'T12:00:00Z'))
}

export function validar(dados, dia = hoje()) {
  const erros = {}
  if (dados.duracao !== 'viagem') return erros
  for (const nome of ['inicio', 'fim']) {
    const d = dados[nome]
    if (!d) continue
    const date = new Date(d + 'T12:00:00Z')
    if (
      !/^\d{4}-\d\d-\d\d$/.test(d) ||
      isNaN(date.valueOf()) ||
      date.toISOString().slice(0, 10) !== d
    )
      erros[nome] = 'Confira o dia, o mês e o ano.'
    else if (d < dia) erros[nome] = 'Use a data de hoje ou uma data futura.'
  }
  if (!erros.fim && !erros.inicio && dados.inicio && dados.fim && dados.fim < dados.inicio)
    erros.fim = 'Escolha uma data igual ou posterior ao início.'
  return erros
}

export function link(dados) {
  const nome = dados.nome?.trim()
  const abertura =
    'Olá, Shark!' +
    (nome ? ' Meu nome é ' + nome + '.' : '') +
    ' Gostaria de pedir um orçamento para treinar em Boraceia.'
  let periodo = ''
  if (dados.duracao === 'regular') periodo = 'Tenho interesse em um plano mensal.'
  if (dados.duracao === 'viagem') {
    const { inicio, fim } = dados
    if (inicio && inicio === fim)
      periodo = 'Gostaria de consultar o valor para treinar no dia ' + dataBR(inicio) + '.'
    else
      periodo =
        'Vou ficar em Boraceia por alguns dias' +
        (inicio ? ' a partir de ' + dataBR(inicio) : '') +
        (fim ? ' até ' + dataBR(fim) : '') +
        '. Há opções de curta duração?'
  }
  const linhas = [
    dados.treino?.length && 'Modalidades de interesse: ' + dados.treino.join(', '),
    periodo,
    dados.turno && 'Período de preferência: ' + dados.turno,
    dados.obs?.trim() && 'Observações: ' + dados.obs.trim(),
    dados.visita && 'Também gostaria de combinar uma visita à academia.',
  ].filter(Boolean)
  const url = new URL(whatsapp)
  url.searchParams.set(
    'text',
    [abertura, linhas.join('\n'), 'Quais são os valores e horários disponíveis?']
      .filter(Boolean)
      .join('\n\n'),
  )
  return url.href
}
