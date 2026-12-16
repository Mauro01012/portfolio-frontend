// Tanto a seleção rápida quanto o formulário usam a mesma conversa.
export function linkOrcamento(destino, dados) {
  const nome = dados.nome?.trim()
  const telefone = dados.telefone?.trim()
  const detalhes = dados.detalhes?.trim()
  const linhas = [
    nome ? 'Olá, equipe do Éden! Meu nome é ' + nome + '.' : 'Olá, equipe do Éden!',
    'Gostaria de solicitar um orçamento para o meu evento.',
  ]
  if (dados.tipo || dados.data || dados.pessoas || dados.local)
    linhas.push(
      '',
      '*Tipo de evento* — ' + (dados.tipo || 'A definir'),
      '*Data* — ' + (dados.data ? dados.data.split('-').reverse().join('/') : 'A definir'),
      '*Convidados* — ' + (dados.pessoas || 'A definir'),
      '*Espaço* — ' + (dados.local || 'A definir'),
    )
  if (telefone) linhas.push('*Telefone* — ' + telefone)
  if (detalhes) linhas.push('', '*Detalhes*', detalhes)
  return destino + '?text=' + encodeURIComponent(linhas.join('\n'))
}

export function telefoneValido(telefone) {
  const valor = telefone.trim()
  if (!valor) return true
  if (!/^\+?[\d ()-]+$/.test(valor)) return false
  const numero = valor.replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '')
  return /^[1-9]\d{9,10}$/.test(numero)
}
