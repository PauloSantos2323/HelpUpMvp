// ===========================================
// LOCALSTORAGE DATABASE - Simula banco MySQL
// ===========================================

// Chaves do localStorage
const STORAGE_KEYS = {
    usuarios: 'helpup_usuarios',
    servicos: 'helpup_servicos',
    conversas: 'helpup_conversas',
    mensagens: 'helpup_mensagens'
};

// Inicializar dados se não existirem
function initStorage() {
    if (!localStorage.getItem(STORAGE_KEYS.usuarios)) {
        localStorage.setItem(STORAGE_KEYS.usuarios, JSON.stringify([]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.servicos)) {
        localStorage.setItem(STORAGE_KEYS.servicos, JSON.stringify([]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.conversas)) {
        localStorage.setItem(STORAGE_KEYS.conversas, JSON.stringify([]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.mensagens)) {
        localStorage.setItem(STORAGE_KEYS.mensagens, JSON.stringify([]));
    }
}

// Gerar ID único
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Helpers para ler/escrever dados
function getData(key) {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
}

function setData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

// Inicializar ao carregar
initStorage();

// ===========================================
// OPERAÇÕES DE USUÁRIOS
// ===========================================

const UsuariosDB = {
    // Listar todos
    listar() {
        return getData(STORAGE_KEYS.usuarios);
    },

    // Buscar por ID
    buscarPorId(id) {
        const usuarios = getData(STORAGE_KEYS.usuarios);
        return usuarios.find(u => u.id === id) || null;
    },

    // Buscar por email
    buscarPorEmail(email) {
        const usuarios = getData(STORAGE_KEYS.usuarios);
        return usuarios.find(u => u.email === email) || null;
    },

    // Criar usuário
    criar(dados) {
        const usuarios = getData(STORAGE_KEYS.usuarios);
        
        // Verificar se email já existe
        if (usuarios.find(u => u.email === dados.email)) {
            throw new Error('Este e-mail já está cadastrado!');
        }

        const novoUsuario = {
            id: generateId(),
            nome: dados.nome,
            email: dados.email,
            senha: dados.senha,
            tipo: dados.tipo,
            cpf: dados.cpf || null,
            cnpj: dados.cnpj || null,
            telefone: dados.telefone || null,
            profissao: dados.profissao || null,
            descricao: dados.descricao || null,
            endereco: dados.endereco || null,
            cidade: dados.cidade || null,
            estado: dados.estado || null,
            cep: dados.cep || null,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        };

        usuarios.push(novoUsuario);
        setData(STORAGE_KEYS.usuarios, usuarios);

        // Retornar sem senha
        const { senha, ...usuarioSemSenha } = novoUsuario;
        return usuarioSemSenha;
    },

    // Atualizar usuário
    atualizar(id, dados) {
        const usuarios = getData(STORAGE_KEYS.usuarios);
        const index = usuarios.findIndex(u => u.id === id);
        
        if (index === -1) {
            throw new Error('Usuário não encontrado');
        }

        usuarios[index] = {
            ...usuarios[index],
            ...dados,
            updated_at: new Date().toISOString()
        };

        setData(STORAGE_KEYS.usuarios, usuarios);

        // Retornar sem senha
        const { senha, ...usuarioSemSenha } = usuarios[index];
        return usuarioSemSenha;
    },

    // Login
    login(email, senha) {
        const usuario = this.buscarPorEmail(email);
        
        if (!usuario) {
            throw new Error('E-mail ou senha incorretos!');
        }

        if (usuario.senha !== senha) {
            throw new Error('E-mail ou senha incorretos!');
        }

        // Retornar sem senha
        const { senha: _, ...usuarioSemSenha } = usuario;
        return usuarioSemSenha;
    },

    // Listar prestadores
    listarPrestadores() {
        const usuarios = getData(STORAGE_KEYS.usuarios);
        return usuarios
            .filter(u => u.tipo === 'trabalhador')
            .map(({ senha, cpf, cnpj, ...usuario }) => usuario);
    }
};

// ===========================================
// OPERAÇÕES DE SERVIÇOS
// ===========================================

const ServicosDB = {
    // Listar todos
    listar(status = null) {
        let servicos = getData(STORAGE_KEYS.servicos);
        
        if (status) {
            servicos = servicos.filter(s => s.status === status);
        }

        return servicos.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    },

    // Buscar por ID
    buscarPorId(id) {
        const servicos = getData(STORAGE_KEYS.servicos);
        return servicos.find(s => s.id === id) || null;
    },

    // Criar serviço
    criar(dados) {
        const servicos = getData(STORAGE_KEYS.servicos);

        const novoServico = {
            id: generateId(),
            cliente_id: dados.clienteId,
            cliente_nome: dados.clienteNome,
            cliente_telefone: dados.clienteTelefone || null,
            tipo_servico: dados.tipoServico,
            descricao: dados.descricao,
            endereco: dados.endereco || null,
            data_desejada: dados.dataDesejada || null,
            horario: dados.horario || null,
            orcamento: dados.orcamento || 'A negociar',
            status: 'pendente',
            trabalhador_id: null,
            trabalhador_nome: null,
            data_aceito: null,
            data_recusado: null,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        };

        servicos.push(novoServico);
        setData(STORAGE_KEYS.servicos, servicos);

        return novoServico;
    },

    // Atualizar serviço
    atualizar(id, dados) {
        const servicos = getData(STORAGE_KEYS.servicos);
        const index = servicos.findIndex(s => s.id === id);
        
        if (index === -1) {
            throw new Error('Serviço não encontrado');
        }

        servicos[index] = {
            ...servicos[index],
            ...dados,
            updated_at: new Date().toISOString()
        };

        setData(STORAGE_KEYS.servicos, servicos);
        return servicos[index];
    },

    // Aceitar serviço
    aceitar(id, trabalhadorId, trabalhadorNome) {
        return this.atualizar(id, {
            status: 'aceito',
            trabalhador_id: trabalhadorId,
            trabalhador_nome: trabalhadorNome,
            data_aceito: new Date().toISOString()
        });
    },

    // Recusar serviço
    recusar(id) {
        return this.atualizar(id, {
            status: 'recusado',
            data_recusado: new Date().toISOString()
        });
    },

    // Listar por cliente
    listarPorCliente(clienteId) {
        const servicos = getData(STORAGE_KEYS.servicos);
        return servicos
            .filter(s => s.cliente_id === clienteId)
            .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    },

    // Listar por trabalhador
    listarPorTrabalhador(trabalhadorId) {
        const servicos = getData(STORAGE_KEYS.servicos);
        return servicos
            .filter(s => s.trabalhador_id === trabalhadorId)
            .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    }
};

// ===========================================
// OPERAÇÕES DE CONVERSAS
// ===========================================

const ConversasDB = {
    // Listar todas
    listar() {
        const conversas = getData(STORAGE_KEYS.conversas);
        return conversas.sort((a, b) => {
            const horaA = a.ultima_mensagem_hora || a.created_at;
            const horaB = b.ultima_mensagem_hora || b.created_at;
            return new Date(horaB) - new Date(horaA);
        });
    },

    // Buscar por ID
    buscarPorId(id) {
        const conversas = getData(STORAGE_KEYS.conversas);
        return conversas.find(c => c.id === id) || null;
    },

    // Buscar por serviço ID
    buscarPorServico(servicoId) {
        const conversas = getData(STORAGE_KEYS.conversas);
        return conversas.find(c => c.servico_id === servicoId) || null;
    },

    // Criar conversa
    criar(dados) {
        const conversas = getData(STORAGE_KEYS.conversas);

        // Verificar se já existe conversa para este serviço
        const existente = conversas.find(c => c.servico_id === dados.servicoId);
        if (existente) {
            return existente;
        }

        const novaConversa = {
            id: generateId(),
            servico_id: dados.servicoId,
            cliente_id: dados.clienteId,
            cliente_nome: dados.clienteNome,
            trabalhador_id: dados.trabalhadorId,
            trabalhador_nome: dados.trabalhadorNome,
            tipo_servico: dados.tipoServico,
            status: 'ativa',
            ultima_mensagem: null,
            ultima_mensagem_hora: null,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        };

        conversas.push(novaConversa);
        setData(STORAGE_KEYS.conversas, conversas);

        return novaConversa;
    },

    // Atualizar conversa
    atualizar(id, dados) {
        const conversas = getData(STORAGE_KEYS.conversas);
        const index = conversas.findIndex(c => c.id === id);
        
        if (index === -1) {
            throw new Error('Conversa não encontrada');
        }

        conversas[index] = {
            ...conversas[index],
            ...dados,
            updated_at: new Date().toISOString()
        };

        setData(STORAGE_KEYS.conversas, conversas);
        return conversas[index];
    },

    // Atualizar última mensagem
    atualizarUltimaMensagem(servicoId, texto) {
        const conversas = getData(STORAGE_KEYS.conversas);
        const conversa = conversas.find(c => c.servico_id === servicoId);
        
        if (conversa) {
            conversa.ultima_mensagem = texto.length > 100 ? texto.substring(0, 100) + '...' : texto;
            conversa.ultima_mensagem_hora = new Date().toISOString();
            conversa.updated_at = new Date().toISOString();
            setData(STORAGE_KEYS.conversas, conversas);
        }
    },

    // Atualizar status
    atualizarStatus(id, status) {
        if (!['ativa', 'finalizada'].includes(status)) {
            throw new Error('Status inválido. Use "ativa" ou "finalizada"');
        }
        return this.atualizar(id, { status });
    },

    // Listar por cliente
    listarPorCliente(clienteId, status = null) {
        let conversas = getData(STORAGE_KEYS.conversas);
        conversas = conversas.filter(c => c.cliente_id === clienteId);
        
        if (status) {
            conversas = conversas.filter(c => c.status === status);
        }

        return conversas.sort((a, b) => {
            const horaA = a.ultima_mensagem_hora || a.created_at;
            const horaB = b.ultima_mensagem_hora || b.created_at;
            return new Date(horaB) - new Date(horaA);
        });
    },

    // Listar por trabalhador
    listarPorTrabalhador(trabalhadorId, status = null) {
        let conversas = getData(STORAGE_KEYS.conversas);
        conversas = conversas.filter(c => c.trabalhador_id === trabalhadorId);
        
        if (status) {
            conversas = conversas.filter(c => c.status === status);
        }

        return conversas.sort((a, b) => {
            const horaA = a.ultima_mensagem_hora || a.created_at;
            const horaB = b.ultima_mensagem_hora || b.created_at;
            return new Date(horaB) - new Date(horaA);
        });
    }
};

// ===========================================
// OPERAÇÕES DE MENSAGENS
// ===========================================

const MensagensDB = {
    // Listar por serviço
    listarPorServico(servicoId) {
        const mensagens = getData(STORAGE_KEYS.mensagens);
        // Normalizar para string para comparação correta
        const servicoIdStr = String(servicoId);
        return mensagens
            .filter(m => String(m.servico_id) === servicoIdStr)
            .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
    },

    // Criar mensagem
    criar(dados) {
        const mensagens = getData(STORAGE_KEYS.mensagens);

        // Normalizar servicoId para string
        const servicoIdStr = String(dados.servicoId);

        const novaMensagem = {
            id: generateId(),
            servico_id: servicoIdStr,
            texto: dados.texto,
            remetente: dados.remetente,
            remetente_id: dados.remetenteId,
            remetente_nome: dados.remetenteNome,
            lida: false,
            created_at: new Date().toISOString()
        };

        mensagens.push(novaMensagem);
        setData(STORAGE_KEYS.mensagens, mensagens);

        // Atualizar última mensagem na conversa
        ConversasDB.atualizarUltimaMensagem(servicoIdStr, dados.texto);

        return novaMensagem;
    },

    // Marcar como lidas
    marcarLidas(servicoId, remetenteId) {
        const mensagens = getData(STORAGE_KEYS.mensagens);
        // Normalizar para string para comparação correta
        const servicoIdStr = String(servicoId);
        
        mensagens.forEach(mensagem => {
            if (String(mensagem.servico_id) === servicoIdStr && 
                mensagem.remetente_id !== remetenteId && 
                !mensagem.lida) {
                mensagem.lida = true;
            }
        });

        setData(STORAGE_KEYS.mensagens, mensagens);
        return { success: true };
    },

    // Contar não lidas
    contarNaoLidas(usuarioId, tipo) {
        const mensagens = getData(STORAGE_KEYS.mensagens);
        const conversas = getData(STORAGE_KEYS.conversas);

        // Filtrar mensagens não lidas que não são do próprio usuário
        let mensagensNaoLidas = mensagens.filter(m => 
            !m.lida && m.remetente_id !== usuarioId
        );

        // Filtrar por tipo (cliente ou trabalhador)
        if (tipo === 'cliente') {
            const servicosIds = conversas
                .filter(c => c.cliente_id === usuarioId)
                .map(c => String(c.servico_id));
            mensagensNaoLidas = mensagensNaoLidas.filter(m => 
                servicosIds.includes(String(m.servico_id))
            );
        } else if (tipo === 'trabalhador') {
            const servicosIds = conversas
                .filter(c => c.trabalhador_id === usuarioId)
                .map(c => String(c.servico_id));
            mensagensNaoLidas = mensagensNaoLidas.filter(m => 
                servicosIds.includes(String(m.servico_id))
            );
        }

        return mensagensNaoLidas.length;
    }
};

// ===========================================
// EXPORTAR API COMPATÍVEL
// ===========================================

window.LocalStorageDB = {
    usuarios: UsuariosDB,
    servicos: ServicosDB,
    conversas: ConversasDB,
    mensagens: MensagensDB,
    
    // Função para limpar todos os dados (útil para testes)
    limparTudo() {
        localStorage.removeItem(STORAGE_KEYS.usuarios);
        localStorage.removeItem(STORAGE_KEYS.servicos);
        localStorage.removeItem(STORAGE_KEYS.conversas);
        localStorage.removeItem(STORAGE_KEYS.mensagens);
        initStorage();
    }
};

