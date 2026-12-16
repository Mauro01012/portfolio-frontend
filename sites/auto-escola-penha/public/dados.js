// Na demonstração, a pessoa escolhe o contato no WhatsApp.
export const numero = ''
export const veiculos = [
  { id: 'carro', nome: 'Carro', categoria: 'B', icon: 'car' },
  { id: 'moto', nome: 'Moto', categoria: 'A', icon: 'bike' },
  { id: 'dupla', nome: 'Carro e moto', categoria: 'AB', icon: 'wheel' },
]
export const objetivos = [
  {
    id: 'primeira',
    titulo: 'Primeira habilitação',
    icon: 'license',
    descricao:
      'Comece pela categoria que você quer tirar. Peça os valores das aulas, o que está incluído e quais despesas ficam à parte.',
  },
  {
    id: 'adicao',
    titulo: 'Adição de categoria',
    icon: 'gear',
    descricao:
      'Já dirige um carro e quer pilotar uma moto, ou o contrário? Indique a categoria que deseja acrescentar e consulte as opções de aulas.',
  },
  {
    id: 'pratica',
    titulo: 'Aulas práticas',
    icon: 'wheel',
    descricao:
      'Quer reforçar as manobras, treinar a baliza ou ganhar confiança no trânsito? Conte o que deseja praticar e pergunte sobre aulas avulsas e pacotes.',
  },
]
export function opcoesValidas(objetivo) {
  return veiculos.filter((v) => !(objetivo === 'adicao' && v.id === 'dupla'))
}
export function link(texto) {
  return 'https://wa.me/' + numero + '?text=' + encodeURIComponent(texto)
}
export function orcamento({ nome, objetivo, veiculo, cambio, turno, aulas, notas } = {}) {
  const curso = objetivos.find((o) => o.id === objetivo)
  const escolha = opcoesValidas(objetivo).find((v) => v.id === veiculo)
  const texto = [
    'Olá, Auto Escola Penha!' + (nome?.trim() ? ' Meu nome é ' + nome.trim() + '.' : ''),
    'Gostaria de um orçamento.',
    '',
  ]
  if (curso) texto.push('Interesse: ' + curso.titulo)
  if (escolha) texto.push('Categoria: ' + escolha.categoria + ' — ' + escolha.nome)
  if (cambio && escolha && escolha.id !== 'moto') texto.push('Câmbio do carro: ' + cambio)
  if (aulas) texto.push('Aulas: ' + aulas)
  if (turno) texto.push('Período de preferência: ' + turno)
  if (notas?.trim()) texto.push('Observações: ' + notas.trim())
  texto.push('', 'Podem me informar os valores, o que está incluído e os horários disponíveis?')
  return link(texto.join('\n'))
}
