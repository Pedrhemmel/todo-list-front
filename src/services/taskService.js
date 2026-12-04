import { requisicao, requisicaoPaginada } from './httpClient'
const LIMITE_MAXIMO = 1000
const ORDENACAO = {
 recente: { ordenarPor: 'criadoEm', ordem: 'desc' },
 prazo: { ordenarPor: 'prazo', ordem: 'asc' },
 prioridade: { ordenarPor: 'prioridade', ordem: 'asc' },
}
function semFiltro(valor) {
 return valor === 'todas' ? undefined : valor
}
async function listar({ busca, status, prioridade, ordenarPor = 'recente', limite = LIMITE_MAXIMO } = {})
{
 return requisicaoPaginada('/tasks', {
 consulta: {
 busca,
 status: semFiltro(status),
 prioridade: semFiltro(prioridade),
 ...ORDENACAO[ordenarPor],
 limit: limite,
 },
 })
}
async function criar({ titulo, prioridade, prazo }) {
 return requisicao('/tasks', { metodo: 'POST', corpo: { titulo, prioridade, prazo } })
}
async function atualizar(id, dadosParciais) {
 return requisicao(`/tasks/${id}`, { metodo: 'PATCH', corpo: dadosParciais })
}
async function remover(id) {
 await requisicao(`/tasks/${id}`, { metodo: 'DELETE' })
}
async function resumo() {
 return requisicao('/tasks/resumo')
}
async function analytics(dias = 7) {
 return requisicao('/tasks/analytics', { consulta: { dias } })
}
const taskService = {
 listar,
 criar,
 atualizar,
 remover,
 resumo,
 analytics,
}
export { taskService }