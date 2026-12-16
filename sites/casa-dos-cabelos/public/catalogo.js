// Na demonstração, a pessoa escolhe o contato no WhatsApp.
export const numero = ''
export const modelos = [
  {
    id: 'ondas',
    nome: 'Ondas de chocolate',
    categoria: 'Perucas',
    peca: 'Peruca front lace',
    tom: 'Castanho',
    textura: 'Ondulado',
    comprimento: 'Longo',
    alt: 'Cabelo castanho longo com ondas largas e reflexos de chocolate',
  },
  {
    id: 'cachos',
    nome: 'Cachos iluminados',
    categoria: 'Perucas',
    peca: 'Peruca cacheada',
    tom: 'Castanho',
    textura: 'Cacheado',
    comprimento: 'Médio',
    alt: 'Cachos castanhos definidos com reflexos de mel na altura dos ombros',
  },
  {
    id: 'liso',
    nome: 'Chanel dourado',
    categoria: 'Perucas',
    peca: 'Peruca chanel',
    tom: 'Loiro',
    textura: 'Liso',
    comprimento: 'Curto',
    alt: 'Cabelo loiro liso com corte chanel e raiz mais escura',
  },
  {
    id: 'aplique',
    nome: 'Rabo de cavalo',
    categoria: 'Apliques',
    peca: 'Aplique de rabo de cavalo',
    tom: 'Castanho',
    textura: 'Ondulado',
    comprimento: 'Longo',
    alt: 'Rabo de cavalo castanho com ondas nas pontas',
  },
  {
    id: 'grisalho',
    nome: 'Pixie prateado',
    categoria: 'Próteses',
    peca: 'Prótese de topo',
    tom: 'Grisalho',
    textura: 'Ondulado',
    comprimento: 'Curto',
    alt: 'Corte curto grisalho com franja lateral e volume no topo',
  },
  {
    id: 'tictac',
    nome: 'Liso intenso',
    categoria: 'Apliques',
    peca: 'Tela de tic-tac',
    tom: 'Preto',
    textura: 'Liso',
    comprimento: 'Longo',
    alt: 'Cabelo preto liso com comprimento até a cintura',
  },
]
export const tons = ['Preto', 'Castanho', 'Loiro', 'Ruivo', 'Grisalho', 'A definir']
export const texturas = ['Liso', 'Ondulado', 'Cacheado', 'Crespo', 'A definir']
export const comprimentos = ['Curto', 'Médio', 'Longo', 'A definir']
export const pecas = [
  'Quero orientação',
  'Peruca',
  'Prótese capilar',
  'Aplique',
  'Front lace',
  'Franja',
  'Mega hair',
]
export const hoje = () =>
  new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Campo_Grande' }).format(new Date())
export const dataBR = (data) => data.split('-').reverse().join('/')

export function whatsapp(mensagem) {
  return 'https://wa.me/' + numero + '?text=' + encodeURIComponent(mensagem)
}

export function pedido(dados, itens = [], visita = false) {
  const nome = dados.nome?.trim()
  const notas = dados.notas?.trim()
  const linhas = [nome ? 'Olá! Meu nome é ' + nome + '.' : 'Olá!']
  if (visita) {
    linhas.push('Gostaria de marcar um atendimento individual na Casa dos Cabelos e das Perucas.')
    if (dados.dia) linhas.push('Data de preferência — ' + dataBR(dados.dia))
    if (dados.periodo) linhas.push('Período — ' + dados.periodo)
    linhas.push('Quais horários estão disponíveis?')
  } else {
    linhas.push('Gostaria de solicitar um orçamento.')
    if (itens.length) {
      linhas.push('', itens.length === 1 ? '*Modelo de referência*' : '*Modelos de referência*')
      for (const m of itens) {
        linhas.push('• ' + m.nome + ' (' + m.peca + ')')
        if (itens.length > 1) linhas.push([m.tom, m.textura, m.comprimento].join(' / '))
      }
    } else if (dados.peca === 'Quero orientação') {
      linhas.push('Preciso de ajuda para escolher a peça.')
    } else if (dados.peca) linhas.push('Peça — ' + dados.peca)
    if (dados.tom) linhas.push('Cor — ' + dados.tom)
    if (dados.textura) linhas.push('Textura — ' + dados.textura)
    if (dados.comprimento) linhas.push('Comprimento — ' + dados.comprimento)
    linhas.push('', 'Poderiam me informar os valores e a disponibilidade?')
  }
  if (notas) linhas.push('', '*Observações*', notas)
  return whatsapp(linhas.join('\n'))
}
