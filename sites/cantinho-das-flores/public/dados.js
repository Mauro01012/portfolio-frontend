// Na demonstração, a pessoa escolhe o contato no WhatsApp.
export const telefone = ''
export const modelos = [
  {
    id: 'jardim',
    nome: 'Buquê Jardim',
    grupo: 'Buquês',
    descricao: 'Rosas em tons de rosa e coral, margaridinhas e flores amarelas com um laço framboesa.',
    ideia: 'buquê colorido com rosas e margaridinhas',
  },
  {
    id: 'cafe',
    nome: 'Cesta Bom Dia',
    grupo: 'Cestas',
    descricao:
      'Uma manhã com croissants, frutas, suco e um ramalhete de margaridas. Consulte as opções de café da manhã.',
    ideia: 'cesta de café da manhã com flores e frutas',
  },
  {
    id: 'girassois',
    nome: 'Raio de Sol',
    grupo: 'Arranjos',
    descricao:
      'Girassóis e margaridas em um vaso claro. Uma combinação alegre para enfeitar a mesa ou o cantinho de trabalho.',
    ideia: 'arranjo de girassóis e margaridas',
  },
  {
    id: 'rosas',
    nome: 'Buquê Amor',
    grupo: 'Buquês',
    descricao:
      'Rosas vermelhas e pequenos ramos brancos, envoltos em papel claro e fita de cetim. Escolha a quantidade de rosas com a floricultura.',
    ideia: 'buquê de rosas vermelhas',
  },
  {
    id: 'bombons',
    nome: 'Doce Surpresa',
    grupo: 'Cestas',
    descricao:
      'Rosas cor-de-rosa e bombons lado a lado em uma caixa redonda com laço. Consulte as opções de chocolate.',
    ideia: 'caixa de rosas com bombons',
  },
  {
    id: 'campo',
    nome: 'Flores do Campo',
    grupo: 'Buquês',
    descricao:
      'Flores desidratadas em tons de lilás, rosa e palha, embrulhadas em papel kraft com laço de cordão.',
    ideia: 'buquê de flores desidratadas',
  },
  {
    id: 'abraco',
    nome: 'Abraço de Urso',
    grupo: 'Presentes',
    descricao:
      'Um ursinho de pelúcia acompanhado de um pequeno buquê de rosas corais. Peça à loja as opções de pelúcia.',
    ideia: 'pelúcia com um pequeno buquê',
  },
  {
    id: 'lirios',
    nome: 'Jardim de Lírios',
    grupo: 'Arranjos',
    descricao:
      'Lírios rosados, rosas brancas, astromélias e folhagens em um vaso de vidro para perfumar a casa.',
    ideia: 'arranjo de lírios rosados e rosas brancas',
  },
]
export const ocasioes = [
  { nome: 'Aniversário', icon: 'gift', ids: ['jardim', 'cafe', 'girassois', 'bombons'] },
  { nome: 'Romance', icon: 'heart', ids: ['rosas', 'bombons', 'abraco', 'lirios'] },
  { nome: 'Agradecimento', icon: 'sun', ids: ['girassois', 'campo', 'lirios', 'cafe'] },
  { nome: 'Só porque sim', icon: 'star', ids: ['abraco', 'jardim', 'campo', 'bombons'] },
]
export const porId = (id) => modelos.find((m) => m.id === id)
export function hoje(instante = new Date()) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(instante)
}
export function linkWhatsApp(texto) {
  return 'https://wa.me/' + telefone + '?text=' + encodeURIComponent(texto)
}
export function pedido({ nome, ocasiao, valor, data, modo, bairro, detalhes } = {}, ids = []) {
  const produtos = [...new Set(ids)].map(porId).filter(Boolean)
  const retirada = modo === 'Retirada na loja'
  const saudacao = `Olá, Cantinho das Flores!${nome?.trim() ? ` Meu nome é ${nome.trim()}.` : ''}`
  const mensagem = [
    saudacao,
    produtos.length > 1
      ? 'Gostaria de comparar os valores destas opções:'
      : 'Gostaria de pedir um orçamento para um presente.',
  ]
  for (const produto of produtos) mensagem.push(`• ${produto.nome} (${produto.ideia})`)
  mensagem.push('')
  if (ocasiao) mensagem.push(`Ocasião: ${ocasiao}`)
  if (valor) mensagem.push(`Faixa que pretendo gastar: ${valor}`)
  if (data)
    mensagem.push(
      `Data desejada: ${new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC' }).format(new Date(`${data}T00:00:00Z`))}`,
    )
  mensagem.push(`Preferência: ${modo || 'A combinar'}`)
  if (!retirada && bairro?.trim()) mensagem.push(`Bairro e cidade: ${bairro.trim()}`)
  if (detalhes?.trim()) mensagem.push(`Observações: ${detalhes.trim()}`)
  mensagem.push(
    '',
    retirada
      ? 'Podem confirmar o valor e a disponibilidade para retirada?'
      : 'Podem confirmar os valores, a disponibilidade e a taxa de entrega?',
  )
  return linkWhatsApp(mensagem.join('\n'))
}
