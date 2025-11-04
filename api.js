// ===========================================
// API HELPER - Usando localStorage
// Substitui chamadas HTTP por localStorage-db
// ===========================================

// Garantir que localStorage-db.js foi carregado
if (typeof window.LocalStorageDB === 'undefined') {
    console.error('❌ localStorage-db.js não foi carregado! Certifique-se de incluir o script antes de api.js');
}

// Helper para simular comportamento async (mantém compatibilidade)
function asyncWrapper(fn) {
    return async function(...args) {
        try {
            return await Promise.resolve(fn(...args));
        } catch (error) {
            throw error;
        }
    };
}

// ===========================================
// APIs DE USUÁRIOS
// ===========================================

const UsuariosAPI = {
    // Criar usuário
    async criar(dados) {
        try {
            return window.LocalStorageDB.usuarios.criar(dados);
        } catch (error) {
            throw new Error(error.message || 'Erro ao criar usuário');
        }
    },

    // Login
    async login(email, senha) {
        try {
            return window.LocalStorageDB.usuarios.login(email, senha);
        } catch (error) {
            throw new Error(error.message || 'E-mail ou senha incorretos!');
        }
    },

    // Buscar por ID
    async buscarPorId(id) {
        const usuario = window.LocalStorageDB.usuarios.buscarPorId(id);
        if (!usuario) {
            throw new Error('Usuário não encontrado');
        }
        return usuario;
    },

    // Atualizar
    async atualizar(id, dados) {
        try {
            return window.LocalStorageDB.usuarios.atualizar(id, dados);
        } catch (error) {
            throw new Error(error.message || 'Erro ao atualizar usuário');
        }
    },

    // Buscar por email (para recuperação)
    async buscarPorEmail(email) {
        try {
            const usuario = window.LocalStorageDB.usuarios.buscarPorEmail(email);
            if (!usuario) {
                throw new Error('E-mail não encontrado');
            }
            // Retornar apenas id, nome, email (sem senha)
            return {
                id: usuario.id,
                nome: usuario.nome,
                email: usuario.email
            };
        } catch (error) {
            return null;
        }
    },

    // Listar prestadores
    async listarPrestadores() {
        return window.LocalStorageDB.usuarios.listarPrestadores();
    }
};

// ===========================================
// APIs DE SERVIÇOS
// ===========================================

const ServicosAPI = {
    // Criar serviço
    async criar(dados) {
        try {
            return window.LocalStorageDB.servicos.criar(dados);
        } catch (error) {
            throw new Error(error.message || 'Erro ao criar serviço');
        }
    },

    // Listar todos
    async listar(status = null) {
        return window.LocalStorageDB.servicos.listar(status);
    },

    // Buscar por ID
    async buscarPorId(id) {
        const servico = window.LocalStorageDB.servicos.buscarPorId(id);
        if (!servico) {
            throw new Error('Serviço não encontrado');
        }
        return servico;
    },

    // Atualizar serviço (status, campos do trabalhador, etc.)
    async atualizar(id, dados) {
        try {
            return window.LocalStorageDB.servicos.atualizar(id, dados);
        } catch (error) {
            throw new Error(error.message || 'Erro ao atualizar serviço');
        }
    },

    // Aceitar serviço
    async aceitar(id, trabalhadorId, trabalhadorNome) {
        try {
            return window.LocalStorageDB.servicos.aceitar(id, trabalhadorId, trabalhadorNome);
        } catch (error) {
            throw new Error(error.message || 'Erro ao aceitar serviço');
        }
    },

    // Recusar serviço
    async recusar(id) {
        try {
            return window.LocalStorageDB.servicos.recusar(id);
        } catch (error) {
            throw new Error(error.message || 'Erro ao recusar serviço');
        }
    },

    // Listar por cliente
    async listarPorCliente(clienteId) {
        return window.LocalStorageDB.servicos.listarPorCliente(clienteId);
    },

    // Listar por trabalhador
    async listarPorTrabalhador(trabalhadorId) {
        return window.LocalStorageDB.servicos.listarPorTrabalhador(trabalhadorId);
    }
};

// ===========================================
// APIs DE CONVERSAS
// ===========================================

const ConversasAPI = {
    // Criar conversa
    async criar(dados) {
        try {
            return window.LocalStorageDB.conversas.criar({
                servicoId: dados.servicoId,
                clienteId: dados.clienteId,
                clienteNome: dados.clienteNome,
                trabalhadorId: dados.trabalhadorId,
                trabalhadorNome: dados.trabalhadorNome,
                tipoServico: dados.tipoServico
            });
        } catch (error) {
            throw new Error(error.message || 'Erro ao criar conversa');
        }
    },

    // Buscar por serviço ID
    async buscarPorServico(servicoId) {
        try {
            const conversa = window.LocalStorageDB.conversas.buscarPorServico(servicoId);
            if (!conversa) {
                throw new Error('Conversa não encontrada');
            }
            return conversa;
        } catch (error) {
            return null;
        }
    },

    // Listar por cliente
    async listarPorCliente(clienteId, status = null) {
        return window.LocalStorageDB.conversas.listarPorCliente(clienteId, status);
    },

    // Listar por trabalhador
    async listarPorTrabalhador(trabalhadorId, status = null) {
        return window.LocalStorageDB.conversas.listarPorTrabalhador(trabalhadorId, status);
    },

    // Atualizar status (ativa/finalizada)
    async atualizarStatus(conversaId, status) {
        try {
            return window.LocalStorageDB.conversas.atualizarStatus(conversaId, status);
        } catch (error) {
            throw new Error(error.message || 'Erro ao atualizar status da conversa');
        }
    }
};

// ===========================================
// APIs DE MENSAGENS
// ===========================================

const MensagensAPI = {
    // Criar mensagem
    async criar(dados) {
        try {
            return window.LocalStorageDB.mensagens.criar({
                servicoId: String(dados.servicoId),
                texto: dados.texto,
                remetente: dados.remetente,
                remetenteId: dados.remetenteId,
                remetenteNome: dados.remetenteNome
            });
        } catch (error) {
            throw new Error(error.message || 'Erro ao criar mensagem');
        }
    },

    // Listar por serviço
    async listarPorServico(servicoId) {
        return window.LocalStorageDB.mensagens.listarPorServico(String(servicoId));
    },

    // Marcar como lidas
    async marcarLidas(servicoId, remetenteId) {
        try {
            return window.LocalStorageDB.mensagens.marcarLidas(String(servicoId), remetenteId);
        } catch (error) {
            throw new Error(error.message || 'Erro ao marcar mensagens como lidas');
        }
    },

    // Contar não lidas
    async contarNaoLidas(usuarioId, tipo) {
        try {
            return window.LocalStorageDB.mensagens.contarNaoLidas(usuarioId, tipo);
        } catch (error) {
            return 0;
        }
    }
};

// ===========================================
// GERENCIADOR DE SESSÃO
// ===========================================

const SessionManager = {
    // Salvar usuário logado (usa sessionStorage ao invés de localStorage)
    setUsuario(usuario) {
        sessionStorage.setItem('usuarioLogado', JSON.stringify(usuario));
    },

    // Obter usuário logado
    getUsuario() {
        const usuario = sessionStorage.getItem('usuarioLogado');
        return usuario ? JSON.parse(usuario) : null;
    },

    // Remover usuário logado
    clearUsuario() {
        sessionStorage.removeItem('usuarioLogado');
    },

    // Verificar se está logado
    isLoggedIn() {
        return this.getUsuario() !== null;
    }
};

// Exportar para uso global
window.API = {
    usuarios: UsuariosAPI,
    servicos: ServicosAPI,
    conversas: ConversasAPI,
    mensagens: MensagensAPI,
    session: SessionManager
};
