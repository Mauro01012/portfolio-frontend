const destino = 'https://wa.me/'
const limpar = (s) => String(s ?? '').trim()

export function validar({ ano, km }) {
  const erros = {}
  const anoMax = new Date().getFullYear() + 1
  if (limpar(ano)) {
    const m = limpar(ano).match(/^(\d{4})(?:\/(\d{2}|\d{4}))?$/)
    const anoBase = Number(m?.[1])
    const modelo = m?.[2]
    const compativel = [anoBase, anoBase + 1].some(
      (a) => a <= anoMax && (!modelo || String(a).endsWith(modelo)),
    )
    if (!m || anoBase < 1886 || anoBase > anoMax || !compativel)
      erros.ano = 'Confira o ano. Ex. 2019 ou 2019/20.'
  }
  if (limpar(km) && !/^(?:\d{1,8}|\d{1,3}(?:\.\d{3}){1,2})$/.test(limpar(km))) {
    erros.km = 'Use um número inteiro, como 75.000.'
  }
  return erros
}

export function link({ servicos = [], modelo, ano, nome, km, relato }) {
  const opcoes = servicos.filter((s) => s !== 'Outro ou não sei')
  const linhas = [
    'Olá, New Life Cars!' + (limpar(nome) ? ' Meu nome é ' + limpar(nome) + '.' : ''),
    'Gostaria de pedir um orçamento.',
    opcoes.length ? 'Serviços: ' + opcoes.join(', ') : '',
    servicos.includes('Outro ou não sei')
      ? (opcoes.length ? 'Também preciso' : 'Preciso') + ' de ajuda para identificar o serviço.'
      : '',
    limpar(modelo) && 'Carro: ' + limpar(modelo),
    limpar(ano) && 'Ano: ' + limpar(ano),
    limpar(km) &&
      'Quilometragem: ' + Number(limpar(km).replaceAll('.', '')).toLocaleString('pt-BR') + ' km',
    limpar(relato) && 'Detalhes: ' + limpar(relato),
  ]
  const url = new URL(destino)
  url.searchParams.set('text', linhas.filter(Boolean).join('\n'))
  return url.href
}
