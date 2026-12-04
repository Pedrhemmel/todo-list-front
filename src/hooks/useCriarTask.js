import { useState } from 'react'

import { taskService } from '../services/taskService'

/** Mutation de criar tarefa. O dono da tarefa não é enviado: a API
 * descobre quem é pelo token.
 * @param {(task: object) => void} [aoConcluir]
 */
function useCriarTask(aoConcluir) {
  // `true` enquanto a criação está em andamento.
  const [enviando, setEnviando] = useState(false)
  // Erro da última tentativa (ou `null`).
  const [erro, setErro] = useState(null)

  async function criar(dados) {
    setEnviando(true)
    setErro(null)
    try {
      // Só os dados do formulário: sem `usuarioId`, a API usa o dono do token.
      const nova = await taskService.criar(dados)
      aoConcluir?.(nova)
      return nova
    } catch (e) {
      setErro(e.message)
      return null
    } finally {
      setEnviando(false)
    }
  }

  return { criar, enviando, erro }
}

export { useCriarTask }