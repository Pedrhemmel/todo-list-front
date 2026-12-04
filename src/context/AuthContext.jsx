
import { createContext, useContext, useEffect, useState } from 'react'

import { registrarAoSessaoInvalida } from '../services/httpClient'
import { usuarioService } from '../services/usuarioService'
import { lerToken, persistirToken } from './authStorage'

const AuthContext = createContext({})

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [carregando, setCarregando] = useState(true)

  useEffect(() => {
    let cancelado = false

    registrarAoSessaoInvalida(() => {
      persistirToken(null)
      setUsuario(null)
    })

    async function hidratar() {
      try {
        if (lerToken()) {
          const conta = await usuarioService.buscarContaAtual()
          if (!cancelado) setUsuario(conta)
        }
      } catch {
        if (!cancelado) {
          persistirToken(null)
          setUsuario(null)
        }
      } finally {
        if (!cancelado) setCarregando(false)
      }
    }

    hidratar()

    return () => {
      cancelado = true
    }
  }, [])

  function abrirSessao(sessao) {
    persistirToken(sessao.accessToken)
    setUsuario(sessao.usuario)
    return sessao.usuario
  }

  async function login(email, senha) {
    const sessao = await usuarioService.verificarCredenciais(email, senha)

    if (!sessao) return null

    return abrirSessao(sessao)
  }

  function logout() {
    setUsuario(null)
    persistirToken(null)
  }

  async function cadastrar(dados) {
    await usuarioService.criar(dados)
    return login(dados.email, dados.senha)
  }

  const autenticado = Boolean(usuario)

  return (
    <AuthContext.Provider
      value={{
        usuario,
        autenticado,
        carregando,
        login,
        logout,
        cadastrar,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
