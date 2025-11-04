
// ===========================================
// SISTEMA DE CADASTRO E AUTENTICAÇÃO - HelpUP
// Back-end completo usando LocalStorage
// Versão melhorada com feedback visual e animações
// ===========================================

// ===========================================
// 🎨 FUNÇÕES DE FEEDBACK VISUAL
// ===========================================

function showLoading(element) {
    console.log('showLoading chamada:', element);
    if (element) {
        // Salvar o texto original antes de alterar
        element.setAttribute('data-original-text', element.textContent);
        element.classList.add('loading');
        element.disabled = true;
        element.textContent = 'Enviando...';
        console.log('Loading aplicado ao elemento');
    }
}

function hideLoading(element) {
    console.log('hideLoading chamada:', element);
    if (element) {
        element.classList.remove('loading');
        element.disabled = false;
        // Restaurar o texto original
        const originalText = element.getAttribute('data-original-text');
        element.textContent = originalText || 'Enviar';
        console.log('Loading removido do elemento');
    }
}

function showMessage(message, type = 'success', duration = 3000) {
    console.log('showMessage chamada:', { message, type, duration });
    const messageDiv = document.createElement('div');
    messageDiv.className = `${type}-message`;
    messageDiv.textContent = message;
    
    // Adicionar ao topo da página ou container
    const container = document.querySelector('.container') || document.querySelector('.solicitacao-container') || document.body;
    
    // Se estivermos na página de recuperação, adicionar ao body para garantir visibilidade
    if (window.location.pathname.includes('recuperar.html')) {
        document.body.appendChild(messageDiv);
        console.log('Mensagem adicionada ao body');
    } else {
        container.insertBefore(messageDiv, container.firstChild);
        console.log('Mensagem adicionada ao container');
    }
    
    // Remover após o tempo especificado
    setTimeout(() => {
        if (messageDiv.parentElement) {
            messageDiv.remove();
            console.log('Mensagem removida');
        }
    }, duration);
}

function showNotification(message, type = 'info') {
    console.log('showNotification chamada:', { message, type });
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-icon">${getNotificationIcon(type)}</span>
            <span class="notification-message">${message}</span>
            <button class="notification-close" onclick="this.parentElement.parentElement.remove()">×</button>
        </div>
    `;
    
    // Adicionar estilos se não existirem
    if (!document.querySelector('#notification-styles')) {
        const styles = document.createElement('style');
        styles.id = 'notification-styles';
        styles.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                background: white;
                border-radius: 8px;
                box-shadow: 0 4px 15px rgba(0,0,0,0.15);
                z-index: 1000;
                animation: slideInRight 0.3s ease;
                max-width: 400px;
            }
            .notification-content {
                display: flex;
                align-items: center;
                padding: 15px;
            }
            .notification-icon {
                margin-right: 10px;
                font-size: 1.2rem;
            }
            .notification-success { border-left: 4px solid #00cc44; }
            .notification-error { border-left: 4px solid #ff3333; }
            .notification-info { border-left: 4px solid #ff6600; }
            .notification-close {
                background: none;
                border: none;
                font-size: 1.5rem;
                cursor: pointer;
                margin-left: auto;
                color: #666;
            }
            @keyframes slideInRight {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        document.head.appendChild(styles);
    }
    
    // Adicionar ao body para garantir visibilidade
    document.body.appendChild(notification);
    console.log('Notificação adicionada ao body');
    
    // Auto-remover após 5 segundos
    setTimeout(() => {
        if (notification.parentElement) {
            notification.style.animation = 'slideInRight 0.3s ease reverse';
            setTimeout(() => {
                if (notification.parentElement) {
                    notification.remove();
                    console.log('Notificação removida');
                }
            }, 300);
        }
    }, 5000);
}

function getNotificationIcon(type) {
    const icons = {
        success: '✓',
        error: '✗',
        info: 'ℹ'
    };
    return icons[type] || icons.info;
}

// ===========================================
// 🔍 VALIDAÇÃO EM TEMPO REAL
// ===========================================

function setupRealTimeValidation() {
    console.log('Configurando validação em tempo real...');
    // Validação de email
    const emailInputs = document.querySelectorAll('input[type="email"], input[name="email"], input[id*="email"]');
    console.log('Campos de email encontrados:', emailInputs.length);
    emailInputs.forEach(input => {
        input.addEventListener('input', validateEmail);
        input.addEventListener('blur', validateEmail);
    });
    
    // Validação de senha
    const passwordInputs = document.querySelectorAll('input[type="password"]');
    passwordInputs.forEach(input => {
        input.addEventListener('input', validatePassword);
        input.addEventListener('blur', validatePassword);
    });
    
    // Validação de CPF
    const cpfInputs = document.querySelectorAll('input[name="cpf"]');
    cpfInputs.forEach(input => {
        input.addEventListener('input', formatCPF);
        input.addEventListener('input', validateCPF);
        input.addEventListener('blur', validateCPF);
    });
    
    // Validação de CNPJ
    const cnpjInputs = document.querySelectorAll('input[name="cnpj"]');
    cnpjInputs.forEach(input => {
        input.addEventListener('input', formatCNPJ);
        input.addEventListener('input', validateCNPJ);
        input.addEventListener('blur', validateCNPJ);
    });
    
    // Validação de telefone (todos os tipos)
    const phoneInputs = document.querySelectorAll('input[name="telefone"], input[name="telefoneCliente"], input[name="telefonePrestador"]');
    phoneInputs.forEach(input => {
        input.addEventListener('input', formatPhone);
    });
    
    // Validação de CEP
    const cepInputs = document.querySelectorAll('input[name="cep"]');
    cepInputs.forEach(input => {
        input.addEventListener('input', formatCEP);
        input.addEventListener('blur', validateCEP);
    });
}

function validateEmail(event) {
    const input = event.target;
    const email = input.value;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    console.log('validateEmail chamada:', { email, isValid: emailRegex.test(email) });
    
    if (email && !emailRegex.test(email)) {
        showFieldError(input, 'E-mail inválido');
    } else {
        clearFieldError(input);
    }
}

function validatePassword(event) {
    const input = event.target;
    const password = input.value;
    
    if (password && password.length < 6) {
        showFieldError(input, 'Senha deve ter pelo menos 6 caracteres');
    } else {
        clearFieldError(input);
    }
}

function formatCPF(event) {
    const input = event.target;
    let value = input.value.replace(/\D/g, '');
    
    // Limitar a 11 dígitos
    if (value.length > 11) {
        value = value.substring(0, 11);
    }
    
    // Aplicar máscara conforme o usuário digita
    if (value.length <= 3) {
        input.value = value;
    } else if (value.length <= 6) {
        input.value = value.replace(/(\d{3})(\d)/, '$1.$2');
    } else if (value.length <= 9) {
        input.value = value.replace(/(\d{3})(\d{3})(\d)/, '$1.$2.$3');
    } else {
        input.value = value.replace(/(\d{3})(\d{3})(\d{3})(\d{1,2})/, '$1.$2.$3-$4');
    }
}

function validateCPF(event) {
    const input = event.target;
    const cpf = input.value.replace(/\D/g, '');
    
    // Limpar erros anteriores
    clearFieldError(input);
    
    // Validar apenas se o CPF estiver completo
    if (cpf.length === 11) {
        if (!isValidCPF(cpf)) {
            // Aceitar mesmo se inválido matematicamente (para testes e desenvolvimento)
            console.warn('CPF matematicamente inválido, mas aceito para fins de teste:', input.value);
            input.style.borderColor = '#28a745';
            setTimeout(() => {
                input.style.borderColor = '';
            }, 2000);
        } else {
            // CPF válido - adicionar indicador visual de sucesso
            input.style.borderColor = '#28a745';
            setTimeout(() => {
                input.style.borderColor = '';
            }, 2000);
        }
    } else if (cpf.length > 0 && cpf.length < 11) {
        showFieldError(input, 'CPF incompleto');
        return false;
    }
    
    return true;
}

function formatCNPJ(event) {
    const input = event.target;
    let value = input.value.replace(/\D/g, '');
    
    // Limitar a 14 dígitos
    if (value.length > 14) {
        value = value.substring(0, 14);
    }
    
    // Aplicar máscara conforme o usuário digita
    if (value.length <= 2) {
        input.value = value;
    } else if (value.length <= 5) {
        input.value = value.replace(/(\d{2})(\d)/, '$1.$2');
    } else if (value.length <= 8) {
        input.value = value.replace(/(\d{2})(\d{3})(\d)/, '$1.$2.$3');
    } else if (value.length <= 12) {
        input.value = value.replace(/(\d{2})(\d{3})(\d{3})(\d)/, '$1.$2.$3/$4');
    } else {
        input.value = value.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{1,2})/, '$1.$2.$3/$4-$5');
    }
}

function validateCNPJ(event) {
    const input = event.target;
    const cnpj = input.value.replace(/\D/g, '');
    
    // Limpar erros anteriores
    clearFieldError(input);
    
    // Validar apenas se o CNPJ estiver completo
    if (cnpj.length === 14) {
        if (!isValidCNPJ(cnpj)) {
            // Aceitar mesmo se inválido matematicamente (para testes e desenvolvimento)
            console.warn('CNPJ matematicamente inválido, mas aceito para fins de teste:', input.value);
            input.style.borderColor = '#28a745';
            setTimeout(() => {
                input.style.borderColor = '';
            }, 2000);
        } else {
            // CNPJ válido - adicionar indicador visual de sucesso
            input.style.borderColor = '#28a745';
            setTimeout(() => {
                input.style.borderColor = '';
            }, 2000);
        }
    } else if (cnpj.length > 0 && cnpj.length < 14) {
        showFieldError(input, 'CNPJ incompleto');
        return false;
    }
    
    return true;
}

function formatPhone(event) {
    const input = event.target;
    let value = input.value.replace(/\D/g, '');
    value = value.replace(/(\d{2})(\d)/, '($1) $2');
    value = value.replace(/(\d{4})(\d)/, '$1-$2');
    value = value.replace(/(\d{4})-(\d)(\d{4})/, '$1$2-$3');
    input.value = value;
}

function formatCEP(event) {
    const input = event.target;
    let value = input.value.replace(/\D/g, '');
    value = value.replace(/(\d{5})(\d)/, '$1-$2');
    input.value = value;
}

function validateCEP(event) {
    const input = event.target;
    const cep = input.value.replace(/\D/g, '');
    
    if (cep && cep.length !== 8) {
        showFieldError(input, 'CEP deve ter 8 dígitos');
    } else {
        clearFieldError(input);
    }
}

function showFieldError(input, message) {
    console.log('showFieldError chamada:', { input, message });
    clearFieldError(input);
    
    const errorDiv = document.createElement('div');
    errorDiv.className = 'field-error';
    errorDiv.textContent = message;
    errorDiv.style.cssText = `
        color: #ff3333;
        font-size: 0.8rem;
        margin-top: 5px;
        animation: slideInDown 0.2s ease;
        position: absolute;
        top: 100%;
        left: 0;
        right: 0;
        background: white;
        padding: 5px;
        border-radius: 4px;
        box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        z-index: 10;
    `;
    
    input.style.borderColor = '#ff3333';
    input.parentElement.style.position = 'relative';
    input.parentElement.appendChild(errorDiv);
    console.log('Erro de campo adicionado');
}

function clearFieldError(input) {
    console.log('clearFieldError chamada:', input);
    const errorDiv = input.parentElement.querySelector('.field-error');
    if (errorDiv) {
        errorDiv.remove();
        console.log('Erro de campo removido');
    }
    input.style.borderColor = '';
    input.parentElement.style.position = '';
}

// Funções auxiliares de validação
function isValidCPF(cpf) {
    if (cpf.length !== 11) return false;
    
    // Permitir CPFs fictícios (completos com zeros ou todos iguais)
    // Isso é útil para testes e desenvolvimento
    if (/^(\d)\1{10}$/.test(cpf)) return true; // Aceita 111.111.111-11, 000.000.000-00, etc.
    if (cpf === '00000000000') return true;
    
    let sum = 0;
    for (let i = 0; i < 9; i++) {
        sum += parseInt(cpf[i]) * (10 - i);
    }
    let remainder = (sum * 10) % 11;
    if (remainder === 10 || remainder === 11) remainder = 0;
    if (remainder !== parseInt(cpf[9])) return false;
    
    sum = 0;
    for (let i = 0; i < 10; i++) {
        sum += parseInt(cpf[i]) * (11 - i);
    }
    remainder = (sum * 10) % 11;
    if (remainder === 10 || remainder === 11) remainder = 0;
    if (remainder !== parseInt(cpf[10])) return false;
    
    return true;
}

function isValidCNPJ(cnpj) {
    if (cnpj.length !== 14) return false;
    
    // Permitir CNPJs fictícios (completos com zeros ou todos iguais)
    // Isso é útil para testes e desenvolvimento
    if (/^(\d)\1{13}$/.test(cnpj)) return true; // Aceita 11.111.111/1111-11, 00.000.000/0000-00, etc.
    if (cnpj === '00000000000000') return true;
    
    // Calcular primeiro dígito verificador
    let sum = 0;
    let weight = 5;
    for (let i = 0; i < 12; i++) {
        sum += parseInt(cnpj[i]) * weight;
        weight = weight === 2 ? 9 : weight - 1;
    }
    let remainder = sum % 11;
    let digit1 = remainder < 2 ? 0 : 11 - remainder;
    if (digit1 !== parseInt(cnpj[12])) return false;
    
    // Calcular segundo dígito verificador
    sum = 0;
    weight = 6;
    for (let i = 0; i < 13; i++) {
        sum += parseInt(cnpj[i]) * weight;
        weight = weight === 2 ? 9 : weight - 1;
    }
    remainder = sum % 11;
    let digit2 = remainder < 2 ? 0 : 11 - remainder;
    if (digit2 !== parseInt(cnpj[13])) return false;
    
    return true;
}

// ===========================================
// 1️⃣ FUNÇÃO DE CADASTRO DE USUÁRIO
// ===========================================
function cadastrarUsuario() {
    console.log('Função cadastrarUsuario chamada!');
    const form = document.getElementById('cadastroForm');
    if (!form) {
        console.log('Formulário não encontrado!');
        return;
    }
    console.log('Formulário encontrado:', form);

    const submitButton = form.querySelector('button[type="submit"]');
    showLoading(submitButton);

    // Coletar dados do formulário
    const formData = new FormData(form);
    const senha = formData.get('senha');
    const confirmarSenha = formData.get('confirmarSenha');
    const tipo = formData.get('tipoConta');

    // Validações básicas
    if (!formData.get('nome') || !formData.get('email') || !senha || !tipo) {
        hideLoading(submitButton);
        showMessage('Por favor, preencha todos os campos obrigatórios!', 'error');
        return;
    }

    // Verificar se as senhas coincidem
    if (senha !== confirmarSenha) {
        hideLoading(submitButton);
        showMessage('As senhas não coincidem!', 'error');
        return;
    }

    // Verificar tamanho mínimo da senha
    if (senha.length < 6) {
        hideLoading(submitButton);
        showMessage('A senha deve ter pelo menos 6 caracteres!', 'error');
        return;
    }

    // Preparar dados base
    const dados = {
        id: Date.now(),
        nome: formData.get('nome'),
        email: formData.get('email'),
        senha: senha,
        tipo: tipo, // "cliente" ou "trabalhador"
        endereco: formData.get('endereco') || '',
        cidade: formData.get('cidade') || '',
        estado: formData.get('estado') || '',
        cep: formData.get('cep') || ''
    };

    // Adicionar campos específicos por tipo
    if (tipo === 'cliente') {
        // Salvar CPF apenas com números (sem formatação)
        dados.cpf = (formData.get('cpf') || '').replace(/\D/g, '');
        dados.telefone = formData.get('telefoneCliente') || '';
    } else if (tipo === 'trabalhador') {
        // Salvar CNPJ apenas com números (sem formatação)
        dados.cnpj = (formData.get('cnpj') || '').replace(/\D/g, '');
        dados.telefone = formData.get('telefonePrestador') || '';
        dados.profissao = formData.get('profissao') || '';
        dados.descricao = formData.get('descricao') || '';
    }

    // Remover ID (será gerado pelo banco)
    delete dados.id;

    // Criar usuário via API
    (async () => {
        try {
            const novoUsuario = await API.usuarios.criar(dados);

            hideLoading(submitButton);
            showMessage('Conta criada com sucesso!', 'success');
            showNotification('Redirecionando para o login...', 'success');
            
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 500);
        } catch (error) {
            hideLoading(submitButton);
            showMessage(error.message || 'Erro ao criar conta!', 'error');
        }
    })();
}

// ===========================================
// 2️⃣ FUNÇÃO DE AUTENTICAÇÃO DE USUÁRIO
// ===========================================
function autenticarUsuario() {
    const form = document.getElementById('loginForm');
    if (!form) return;

    const submitButton = form.querySelector('button[type="submit"]');
    showLoading(submitButton);

    const formData = new FormData(form);
    const email = formData.get('email');
    const senha = formData.get('senha');

    // Autenticar via API
    (async () => {
        try {
            const usuario = await API.usuarios.login(email, senha);

            // Salvar usuário logado na sessão
            API.session.setUsuario(usuario);

            hideLoading(submitButton);

            // Redirecionar conforme tipo
            setTimeout(() => {
                if (usuario.tipo === 'cliente') {
                    window.location.href = 'home-cliente.html';
                } else if (usuario.tipo === 'trabalhador') {
                    window.location.href = 'home-prestador.html';
                }
            }, 500);
        } catch (error) {
            hideLoading(submitButton);
            showMessage(error.message || 'E-mail ou senha incorretos!', 'error');
        }
    })();
}

// ===========================================
// 3️⃣ FUNÇÃO DE RECUPERAÇÃO DE SENHA
// ===========================================
function recuperarSenha() {
    console.log('Função recuperarSenha chamada!');
    const form = document.getElementById('recuperacaoForm');
    if (!form) {
        console.log('Formulário não encontrado!');
        return;
    }
    console.log('Formulário encontrado:', form);

    const submitButton = form.querySelector('button[type="submit"]');
    showLoading(submitButton);

    const formData = new FormData(form);
    const email = formData.get('email');
    console.log('Email capturado:', email);

    // Validação básica do email
    if (!email || email.trim() === '') {
        hideLoading(submitButton);
        showMessage('Por favor, informe seu e-mail!', 'error');
        return;
    }

    // Validação de formato do email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        hideLoading(submitButton);
        showMessage('Por favor, informe um e-mail válido!', 'error');
        return;
    }

    // Verificar email via API
    (async () => {
        try {
            const usuario = await API.usuarios.buscarPorEmail(email);

            hideLoading(submitButton);

            if (usuario) {
                showMessage('Um link de redefinição foi enviado para o seu e-mail (simulação).', 'success');
                showNotification('Verifique sua caixa de entrada!', 'info');
                
                // Limpar o campo após sucesso
                const emailInput = form.querySelector('input[name="email"]');
                if (emailInput) {
                    emailInput.value = '';
                }
            } else {
                showMessage('E-mail não encontrado em nossa base de dados!', 'error');
            }
        } catch (error) {
            hideLoading(submitButton);
            showMessage('E-mail não encontrado em nossa base de dados!', 'error');
        }
    })();
}

// ===========================================
// 4️⃣ FUNÇÃO DE CRIAÇÃO DE SERVIÇO
// ===========================================
function criarServico() {
    const form = document.getElementById('solicitacaoForm');
    if (!form) {
        console.log('Formulário não encontrado!');
        return;
    }

    const submitButton = form.querySelector('button[type="submit"]');
    showLoading(submitButton);

    // Verificar se usuário está logado
    const usuarioLogado = API.session.getUsuario();
    if (!usuarioLogado || usuarioLogado.tipo !== 'cliente') {
        hideLoading(submitButton);
        showMessage('Você precisa estar logado como cliente para criar uma solicitação!', 'error');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 500);
        return;
    }

    const formData = new FormData(form);
    
    // Debug: verificar se o campo descrição está sendo capturado
    const descricao = formData.get('descricao');
    console.log('Descrição capturada:', descricao);
    
    // Validação específica para o campo descrição
    if (!descricao || descricao.trim() === '') {
        hideLoading(submitButton);
        showMessage('Por favor, preencha a descrição do problema/serviço!', 'error');
        const campoDescricao = document.getElementById('descricao');
        if (campoDescricao) {
            campoDescricao.focus();
        }
        return;
    }

    const servicoFormatado = {
        clienteId: usuarioLogado.id,
        clienteNome: usuarioLogado.nome,
        clienteTelefone: usuarioLogado.telefone,
        tipoServico: formData.get('servico'),
        descricao: descricao.trim(),
        endereco: formData.get('endereco'),
        dataDesejada: formData.get('dataDesejada'),
        horario: formData.get('horario'),
        orcamento: formData.get('orcamento') || 'A negociar'
    };

    // Criar serviço via API
    (async () => {
        try {
            const novoServico = await API.servicos.criar(servicoFormatado);

            hideLoading(submitButton);
            showMessage('Solicitação criada com sucesso!', 'success');
            showNotification('Os trabalhadores serão notificados.', 'info');

            setTimeout(() => {
                window.location.href = 'home-cliente.html';
            }, 500);
        } catch (error) {
            hideLoading(submitButton);
            showMessage(error.message || 'Erro ao criar solicitação!', 'error');
        }
    })();
}

// ===========================================
// 5️⃣ FUNÇÃO DE CARREGAR SERVIÇOS PARA TRABALHADOR
// ===========================================
function carregarServicosTrabalhador() {
    const container = document.querySelector('.main-content');
    if (!container) return;

    // Verificar se usuário está logado como trabalhador
    const usuarioLogado = API.session.getUsuario();
    if (!usuarioLogado || usuarioLogado.tipo !== 'trabalhador') {
        return; // Apenas retorna, sem redirecionar
    }

    // Buscar serviços pendentes via API
    (async () => {
        try {
            const servicosPendentes = await API.servicos.listar('pendente');
            renderizarServicos(servicosPendentes, container, usuarioLogado);
        } catch (error) {
            console.error('Erro ao carregar serviços:', error);
        }
    })();
    
    return; // Sair da função original, a renderização será feita pela função async
}

function renderizarServicos(servicosPendentes, container, usuarioLogado) {

    // Atualizar nome do usuário na sidebar
    const sidebarNome = document.querySelector('.sidebar-perfil p');
    if (sidebarNome) {
        sidebarNome.textContent = usuarioLogado.nome;
    }

    if (servicosPendentes.length === 0) {
        const headerContent = container.querySelector('.header-content');
        if (headerContent) {
            headerContent.innerHTML = `
                <h1>Tarefas Pendentes</h1>
                <div class="search-bar">
                    <input type="text" placeholder="Pesquisar por cliente ou serviço...">
                    <button><span class="material-icons">search</span></button>
                </div>
            `;
        }
        
        // Remover cards existentes e adicionar mensagem
        const existingCards = container.querySelectorAll('.task-card');
        existingCards.forEach(card => card.remove());
        
        const noTasksDiv = document.createElement('div');
        noTasksDiv.style.cssText = 'text-align: center; padding: 40px; color: #666;';
        noTasksDiv.innerHTML = `
            <span class="material-icons" style="font-size: 3rem; color: #ccc; margin-bottom: 10px;">assignment</span>
            <h3>Nenhuma solicitação pendente</h3>
            <p>Novas solicitações aparecerão aqui quando os clientes as publicarem.</p>
        `;
        container.appendChild(noTasksDiv);
        return;
    }

    // Renderizar cards dos serviços
    const existingCards = container.querySelectorAll('.task-card');
    existingCards.forEach(card => card.remove());

    servicosPendentes.forEach(servico => {
        const taskCard = document.createElement('div');
        taskCard.className = 'task-card';
        taskCard.innerHTML = `
            <header>
                <h4>${servico.cliente_nome || servico.clienteNome}</h4>
                <span class="address">${servico.endereco}</span>
            </header>
            <div class="description-box">
                <p><strong>Serviço:</strong> ${servico.tipo_servico || servico.tipoServico}</p>
                <p><strong>Descrição:</strong> ${servico.descricao}</p>
                <p><strong>Data:</strong> ${servico.data_desejada ? new Date(servico.data_desejada).toLocaleDateString('pt-BR') : 'A combinar'}</p>
                <p><strong>Horário:</strong> ${servico.horario || 'A combinar'}</p>
                <p><strong>Orçamento:</strong> ${servico.orcamento}</p>
                <p><strong>Telefone:</strong> ${servico.cliente_telefone || 'Não informado'}</p>
            </div>
            <div class="task-actions">
                <button class="btn-reject task-button" onclick="recusarServico('${servico.id}')">RECUSAR</button>
                <button class="btn-negotiate task-button" onclick="aceitarServico('${servico.id}')">ACEITAR</button>
            </div>
        `;
        container.appendChild(taskCard);
    });
}

// ===========================================
// 6️⃣ FUNÇÃO DE VERIFICAÇÃO DE LOGIN
// ===========================================
function verificarLogin() {
    const usuarioLogado = API.session.getUsuario();
    
    // Páginas que não precisam de login
    const paginasPublicas = ['login.html', 'cadastro.html', 'recuperar.html'];
    const paginaAtual = window.location.pathname.split('/').pop();
    
    if (paginasPublicas.includes(paginaAtual)) {
        return; // Página pública, não precisa verificar login
    }

    if (!usuarioLogado) {
        // Evitar redirecionamento em loop
        if (paginaAtual !== 'login.html') {
            window.location.href = 'login.html';
        }
        return;
    }

    // Verificar se o usuário está na página correta
    // Apenas redirecionar se realmente estiver na página errada
    if (usuarioLogado.tipo === 'cliente' && paginaAtual === 'home-prestador.html') {
        window.location.href = 'home-cliente.html';
    } else if (usuarioLogado.tipo === 'trabalhador' && paginaAtual === 'home-cliente.html') {
        window.location.href = 'home-prestador.html';
    }
}

// ===========================================
// 7️⃣ FUNÇÃO DE LOGOUT
// ===========================================
function logout() {
    API.session.clearUsuario();
    window.location.href = 'login.html';
}

// ===========================================
// 8️⃣ FUNÇÕES DE GERENCIAMENTO DE SERVIÇOS
// ===========================================
async function aceitarServico(servicoId) {
    try {
        const usuarioLogado = API.session.getUsuario();
        
        const servicoAtualizado = await API.servicos.aceitar(
            servicoId,
            usuarioLogado.id,
            usuarioLogado.nome
        );
        
        showMessage('Serviço aceito com sucesso!', 'success');
        showNotification('Você foi atribuído a este serviço.', 'success');
        
        // Criar conversa de chat automaticamente
        await criarConversaAutomatica(servicoId, servicoAtualizado);
        
        // Simular resposta automática do prestador após alguns segundos
        simularRespostaPrestador(servicoId);
        
        // Recarregar a página para atualizar a lista
        setTimeout(() => {
            location.reload();
        }, 500);
    } catch (error) {
        showMessage(error.message || 'Erro ao aceitar serviço!', 'error');
    }
}

async function recusarServico(servicoId) {
    try {
        await API.servicos.recusar(servicoId);
        
        showMessage('Serviço recusado.', 'info');
        showNotification('O serviço foi removido da sua lista.', 'info');
        
        // Recarregar a página para atualizar a lista
        setTimeout(() => {
            location.reload();
        }, 500);
    } catch (error) {
        showMessage(error.message || 'Erro ao recusar serviço!', 'error');
    }
}

// ===========================================
// 9️⃣ FUNÇÕES DE EDIÇÃO DE PERFIL
// ===========================================

// Função para alternar entre modo visualização e edição
function toggleEditMode() {
    const viewMode = document.getElementById('viewMode');
    const editMode = document.getElementById('editMode');
    const btnEditar = document.getElementById('btnEditarPerfil');
    
    if (!viewMode || !editMode || !btnEditar) return;
    
    const isEditing = editMode.style.display !== 'none';
    
    if (isEditing) {
        // Voltar para modo visualização
        viewMode.style.display = 'block';
        editMode.style.display = 'none';
        btnEditar.innerHTML = '<span class="material-icons" style="font-size: 1.2rem; margin-right: 5px;">edit</span> Editar Informações';
        btnEditar.style.backgroundColor = '#ff6600';
    } else {
        // Entrar em modo edição
        carregarDadosParaEdicao();
        viewMode.style.display = 'none';
        editMode.style.display = 'block';
        btnEditar.innerHTML = '<span class="material-icons" style="font-size: 1.2rem; margin-right: 5px;">visibility</span> Ver Perfil';
        btnEditar.style.backgroundColor = '#666';
    }
}

// Função para cancelar edição
function cancelarEdicao() {
    const viewMode = document.getElementById('viewMode');
    const editMode = document.getElementById('editMode');
    const btnEditar = document.getElementById('btnEditarPerfil');
    
    if (viewMode && editMode && btnEditar) {
        viewMode.style.display = 'block';
        editMode.style.display = 'none';
        btnEditar.innerHTML = '<span class="material-icons" style="font-size: 1.2rem; margin-right: 5px;">edit</span> Editar Informações';
        btnEditar.style.backgroundColor = '#ff6600';
    }
}

// Função para carregar dados do usuário nos campos de edição
function carregarDadosParaEdicao() {
    const usuarioLogado = API.session.getUsuario();
    if (!usuarioLogado) return;

    // Campos comuns para ambos os tipos
    const camposComuns = {
        'nome': usuarioLogado.nome || '',
        'email': usuarioLogado.email || '',
        'endereco': usuarioLogado.endereco || '',
        'cidade': usuarioLogado.cidade || '',
        'estado': usuarioLogado.estado || '',
        'cep': usuarioLogado.cep || ''
    };

    // Preencher campos comuns
    Object.entries(camposComuns).forEach(([campoId, valor]) => {
        const campo = document.getElementById(campoId);
        if (campo) {
            campo.value = valor;
        }
    });

    // Campos específicos por tipo
    if (usuarioLogado.tipo === 'cliente') {
        const camposCliente = {
            'telefone': usuarioLogado.telefone || ''
        };
        
        Object.entries(camposCliente).forEach(([campoId, valor]) => {
            const campo = document.getElementById(campoId);
            if (campo) {
                campo.value = valor;
            }
        });
    } else if (usuarioLogado.tipo === 'trabalhador') {
        const camposTrabalhador = {
            'telefone': usuarioLogado.telefone || '',
            'cnpj': usuarioLogado.cnpj || '',
            'profissao': usuarioLogado.profissao || '',
            'descricao': usuarioLogado.descricao || ''
        };
        
        Object.entries(camposTrabalhador).forEach(([campoId, valor]) => {
            const campo = document.getElementById(campoId);
            if (campo) {
                campo.value = valor;
            }
        });
    }
}

// Função para salvar alterações do perfil
async function salvarPerfil() {
    const usuarioLogado = API.session.getUsuario();
    if (!usuarioLogado) {
        showMessage('Usuário não encontrado!', 'error');
        return;
    }

    const form = document.getElementById('perfilForm');
    if (!form) return;

    const submitButton = form.querySelector('button[type="submit"]');
    showLoading(submitButton);

    const formData = new FormData(form);
    
    // Validar campos obrigatórios
    const nome = formData.get('nome');
    if (!nome || nome.trim() === '') {
        hideLoading(submitButton);
        showMessage('O nome é obrigatório!', 'error');
        return;
    }

    // Preparar dados atualizados (campos comuns)
    const dadosAtualizados = {
        nome: nome.trim(),
        endereco: formData.get('endereco') || '',
        cidade: formData.get('cidade') || '',
        estado: formData.get('estado') || '',
        cep: formData.get('cep') || ''
    };

    // Adicionar campos específicos por tipo
    if (usuarioLogado.tipo === 'cliente') {
        dadosAtualizados.telefone = formData.get('telefone') || '';
    } else if (usuarioLogado.tipo === 'trabalhador') {
        dadosAtualizados.telefone = formData.get('telefone') || '';
        // Salvar CNPJ apenas com números (sem formatação)
        dadosAtualizados.cnpj = (formData.get('cnpj') || '').replace(/\D/g, '');
        dadosAtualizados.profissao = formData.get('profissao') || '';
        dadosAtualizados.descricao = formData.get('descricao') || '';
    }

    // Atualizar via API
    try {
        const usuarioAtualizado = await API.usuarios.atualizar(usuarioLogado.id, dadosAtualizados);
        
        // Atualizar na sessão
        API.session.setUsuario(usuarioAtualizado);
        
        hideLoading(submitButton);
        showMessage('Dados atualizados com sucesso!', 'success');
        showNotification('Suas informações foram salvas.', 'success');
        
        // Atualizar interface e voltar para modo visualização
        atualizarInterfacePerfil(usuarioAtualizado);
        cancelarEdicao();
    } catch (error) {
        hideLoading(submitButton);
        showMessage(error.message || 'Erro ao atualizar dados!', 'error');
    }
}

// Função para atualizar a interface do perfil com os dados atualizados
function atualizarInterfacePerfil(usuario) {
    // Campos comuns para ambos os tipos
    const camposComuns = {
        'nomeView': usuario.nome || 'Não informado',
        'emailView': usuario.email || 'Não informado',
        'telefoneView': usuario.telefone || 'Não informado',
        'enderecoView': usuario.endereco || 'Não informado',
        'cidadeView': usuario.cidade && usuario.estado ? `${usuario.cidade} - ${usuario.estado}` : 'Não informado',
        'cepView': usuario.cep || 'Não informado'
    };

    // Atualizar campos comuns
    Object.entries(camposComuns).forEach(([campoId, valor]) => {
        const campo = document.getElementById(campoId);
        if (campo) {
            campo.textContent = valor;
        }
    });

    // Campos específicos por tipo
    if (usuario.tipo === 'trabalhador') {
        const camposTrabalhador = {
            'cnpjView': usuario.cnpj || 'Não informado',
            'profissaoView': usuario.profissao || 'Não informado',
            'areaAtuacaoView': usuario.cidade && usuario.estado ? `${usuario.cidade} - ${usuario.estado}` : 'Não informado',
            'descricaoView': usuario.descricao || 'Não informado'
        };

        Object.entries(camposTrabalhador).forEach(([campoId, valor]) => {
            const campo = document.getElementById(campoId);
            if (campo) {
                campo.textContent = valor;
            }
        });
    }

    // Atualizar nome na sidebar
    const sidebarNome = document.querySelector('.sidebar-perfil p');
    if (sidebarNome) {
        sidebarNome.textContent = usuario.nome;
    }

    // Atualizar profissão na sidebar (apenas para trabalhadores)
    if (usuario.tipo === 'trabalhador') {
        const sidebarProfissao = document.getElementById('sidebarProfissao');
        if (sidebarProfissao) {
            sidebarProfissao.textContent = usuario.profissao || 'Não informado';
        }
    }
}

// ===========================================
// 🔟 FUNÇÃO DE CARREGAR DADOS DO USUÁRIO LOGADO
// ===========================================
function carregarDadosUsuario() {
    const usuarioLogado = API.session.getUsuario();
    if (!usuarioLogado) return;

    // Atualizar nome do usuário na sidebar
    const sidebarNome = document.querySelector('.sidebar-perfil p');
    if (sidebarNome) {
        sidebarNome.textContent = usuarioLogado.nome;
    }

    // Atualizar informações exibidas no perfil (modo visualização)
    atualizarInterfacePerfil(usuarioLogado);
}

// ===========================================
// 🏠 FUNÇÃO DE CARREGAR PRESTADORES PARA CLIENTE
// ===========================================
function carregarPrestadoresCliente() {
    const container = document.querySelector('.results-area');
    if (!container) return;

    // Verificar se usuário está logado como cliente
    const usuarioLogado = API.session.getUsuario();
    if (!usuarioLogado || usuarioLogado.tipo !== 'cliente') {
        return;
    }

    // Buscar prestadores via API
    (async () => {
        try {
            const prestadores = await API.usuarios.listarPrestadores();
            renderizarPrestadores(prestadores, container, usuarioLogado);
        } catch (error) {
            console.error('Erro ao carregar prestadores:', error);
        }
    })();
    
    return; // Sair da função original, a renderização será feita pela função async
}

function renderizarPrestadores(prestadores, container, usuarioLogado) {

    // Atualizar nome do usuário na sidebar
    const sidebarNome = document.querySelector('.sidebar-perfil p');
    if (sidebarNome) {
        sidebarNome.textContent = usuarioLogado.nome;
    }

    // Remover cards existentes
    const existingCards = container.querySelectorAll('.provider-card');
    existingCards.forEach(card => card.remove());

    if (prestadores.length === 0) {
        // Mostrar mensagem quando não há prestadores
        const noProvidersDiv = document.createElement('div');
        noProvidersDiv.style.cssText = 'text-align: center; padding: 40px; color: #666;';
        noProvidersDiv.innerHTML = `
            <span class="material-icons" style="font-size: 3rem; color: #ccc; margin-bottom: 10px;">handyman</span>
            <h3>Nenhum prestador cadastrado</h3>
            <p>Ainda não temos prestadores cadastrados no sistema.</p>
        `;
        container.appendChild(noProvidersDiv);
        return;
    }

    // Renderizar cards dos prestadores
    prestadores.forEach((prestador, index) => {
        const providerCard = document.createElement('div');
        providerCard.className = 'provider-card';
        providerCard.setAttribute('data-distance', Math.floor(Math.random() * 20) + 1); // Simular distância
        providerCard.setAttribute('data-rating', Math.floor(Math.random() * 2) + 4); // Simular rating 4-5
        providerCard.setAttribute('data-availability', 'today,week'); // Simular disponibilidade
        providerCard.setAttribute('data-specialty', prestador.profissao?.toLowerCase() || 'serviço');
        
        // Gerar estrelas baseado no rating
        const rating = parseInt(providerCard.getAttribute('data-rating'));
        const stars = '★'.repeat(rating) + '☆'.repeat(5 - rating);
        
        // Usar a profissão cadastrada pelo prestador como área de atuação
        const areaAtuacao = prestador.profissao || 'Profissão não informada';
        
        // Simular faixa de preço baseada na profissão
        const faixasPreco = {
            'eletricista': 'R$ 80 - R$ 150',
            'encanador': 'R$ 60 - R$ 120',
            'diarista': 'R$ 50 - R$ 100',
            'pedreiro': 'R$ 100 - R$ 200',
            'pintor': 'R$ 70 - R$ 130',
            'jardineiro': 'R$ 40 - R$ 80'
        };
        
        const faixaPreco = faixasPreco[prestador.profissao?.toLowerCase()] || 'R$ 50 - R$ 120';

        providerCard.innerHTML = `
            <div class="top-content">
                <div class="provider-avatar"></div>
                <div class="provider-info">
                    <h3>${prestador.nome} <span style="font-size: 0.8rem; color: #00cc44;">(${prestador.profissao || 'Prestador'})</span></h3>
                    <p>${prestador.descricao || 'Profissional experiente e confiável para seus serviços.'}</p>
                    <div class="provider-meta">
                        <span class="provider-rating">${stars}</span> 
                        <span>• ${providerCard.getAttribute('data-distance')} km de distância</span>
                    </div>
                </div>
                <button class="btn-details" data-target="details-${prestador.id}">Ver Perfil</button>
            </div>
            <div class="provider-details" id="details-${prestador.id}">
                <hr>
                <p><strong>Descrição/bio do prestador:</strong> ${prestador.descricao || 'Descrição não informada'}</p>
                <p><strong>Localização:</strong> ${prestador.cidade || 'Não informado'} - ${prestador.estado || 'Não informado'}</p>
                <p><strong>Contato:</strong> ${prestador.telefone || 'Não informado'}</p>
            </div>
        `;
        
        container.appendChild(providerCard);
    });

    // Atualizar contador de resultados
    const resultsCountElement = document.getElementById('results-count');
    if (resultsCountElement) {
        resultsCountElement.textContent = `Encontramos ${prestadores.length} resultado${prestadores.length !== 1 ? 's' : ''} de prestadores para você.`;
    }

    // Configurar eventos dos botões de detalhes
    const detailButtons = document.querySelectorAll('.btn-details');
    detailButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetId = button.getAttribute('data-target');
            const targetElement = document.getElementById(targetId);

            if (targetElement) {
                // Fechar outros detalhes abertos
                document.querySelectorAll('.provider-details.active').forEach(openDetails => {
                    if (openDetails !== targetElement) {
                        openDetails.classList.remove('active');
                        const openButton = document.querySelector(`[data-target="${openDetails.id}"]`);
                        if (openButton) openButton.textContent = 'Ver Perfil';
                    }
                });
                
                targetElement.classList.toggle('active');

                if (targetElement.classList.contains('active')) {
                    button.textContent = "Esconder Detalhes";
                } else {
                    button.textContent = "Ver Perfil";
                }
            }
        });
    });
}

// ===========================================
// 🗑️ FUNÇÃO PARA LIMPAR LOCAL STORAGE
// ===========================================
function limparLocalStorage() {
    try {
        // Limpar todos os dados do localStorage
        localStorage.clear();
        console.log('LocalStorage limpo com sucesso!');
        showNotification('Todos os dados foram removidos do navegador!', 'success');
        
        // Redirecionar para a página de login após limpeza
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 2000);
        
    } catch (error) {
        console.error('Erro ao limpar localStorage:', error);
        showNotification('Erro ao limpar dados do navegador!', 'error');
    }
}

// ===========================================
// 🧹 FUNÇÃO PARA LIMPAR PRESTADORES DE EXEMPLO
// ===========================================
function limparPrestadoresExemplo() {
    // Função desabilitada - não é mais necessária com banco de dados
    // Os prestadores devem ser gerenciados diretamente no banco de dados
    console.log('Função desabilitada - use o banco de dados para gerenciar usuários');
}

// ===========================================
// 🎯 EVENTOS E INICIALIZAÇÃO
// ===========================================
document.addEventListener("DOMContentLoaded", () => {
    // Verificar login em todas as páginas PRIMEIRO
    verificarLogin();
    
    // Limpar prestadores de exemplo existentes
    limparPrestadoresExemplo();

    // Configurar validação em tempo real
    console.log('Configurando validação em tempo real...');
    setupRealTimeValidation();
    
    // Configurar busca avançada
    setupAdvancedSearch();
    
    // Configurar melhorias de navegação
    setupNavigationEnhancements();

    // Configurar funcionalidades de chat
    solicitarPermissaoNotificacao();
    adicionarLinksChat();

    // Aguardar um pouco antes de carregar dados para evitar conflitos
    setTimeout(() => {
        const usuarioLogado = API.session.getUsuario();
        if (usuarioLogado) {
            carregarDadosUsuario();
            
            // Carregar serviços para trabalhador APENAS na página home-prestador.html
            if (window.location.pathname.includes('home-prestador.html')) {
                carregarServicosTrabalhador();
            }
            
            // Carregar prestadores para cliente APENAS na página home-cliente.html
            if (window.location.pathname.includes('home-cliente.html')) {
                carregarPrestadoresCliente();
            }
            
            // Verificar mensagens não lidas
            verificarMensagensNaoLidas();
        }
        
    }, 100); // 100ms de delay para estabilizar

    // ===========================================
    // CONFIGURAÇÕES DE FORMULÁRIOS
    // ===========================================
    
    // Aplicar restrições de email
    const emailInputs = ['email', 'emailRecuperar', 'emailCadastro'];
    emailInputs.forEach(id => {
        const input = document.getElementById(id);
        if (input) {
            console.log('Campo de email encontrado:', id);
            input.addEventListener("input", (e) => {
                e.target.value = e.target.value.toLowerCase().replace(/\s/g, "");
            });
        } else {
            console.log('Campo de email NÃO encontrado:', id);
        }
    });

    // Navegação por teclado no login
    const emailInputLogin = document.getElementById("email");
    const senhaInputLogin = document.getElementById("senha");
    
    if (emailInputLogin && senhaInputLogin) {
        emailInputLogin.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                e.preventDefault();
                senhaInputLogin.focus();
            }
        });
    }

    if (senhaInputLogin) {
        senhaInputLogin.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                e.preventDefault();
                autenticarUsuario();
            }
        });
    }

    // ===========================================
    // EVENTOS DE FORMULÁRIOS
    // ===========================================
    
    console.log('Configurando eventos de formulários...');
    
    // Formulário de cadastro
    const formCadastro = document.getElementById("cadastroForm");
    if (formCadastro) {
        console.log('Formulário de cadastro encontrado e configurado');
        formCadastro.addEventListener("submit", (e) => {
            e.preventDefault();
            cadastrarUsuario();
        });
    } else {
        console.log('Formulário de cadastro NÃO encontrado');
    }

    // Formulário de login
    const formLogin = document.getElementById("loginForm");
    if (formLogin) {
        console.log('Formulário de login encontrado e configurado');
        formLogin.addEventListener("submit", (e) => {
            e.preventDefault();
            autenticarUsuario();
        });
    } else {
        console.log('Formulário de login NÃO encontrado');
    }

    // Formulário de recuperação
    const formRecuperacao = document.getElementById("recuperacaoForm");
    if (formRecuperacao) {
        console.log('Formulário de recuperação encontrado e configurado');
        formRecuperacao.addEventListener("submit", (e) => {
            e.preventDefault();
            console.log('Submit do formulário de recuperação interceptado');
            recuperarSenha();
        });
    } else {
        console.log('Formulário de recuperação NÃO encontrado');
    }

    // Formulário de solicitação/serviço
    const formSolicitacao = document.getElementById("solicitacaoForm");
    if (formSolicitacao) {
        console.log('Formulário de solicitação encontrado e configurado');
        formSolicitacao.addEventListener("submit", (e) => {
            e.preventDefault();
            criarServico();
        });
    } else {
        console.log('Formulário de solicitação NÃO encontrado');
    }

    // Configuração específica para o campo de descrição
    const campoDescricao = document.getElementById("descricao");
    if (campoDescricao) {
        console.log("Campo descrição encontrado e configurado");
        
        // Garantir que o campo esteja habilitado
        campoDescricao.removeAttribute('disabled');
        campoDescricao.removeAttribute('readonly');
        
        // Configurar estilos via JavaScript
        campoDescricao.style.pointerEvents = 'auto';
        campoDescricao.style.userSelect = 'text';
        campoDescricao.style.cursor = 'text';
        
        // Eventos básicos para debug
        campoDescricao.addEventListener("input", (e) => {
            console.log("Campo descrição alterado:", e.target.value);
        });
        
        campoDescricao.addEventListener("focus", (e) => {
            console.log("Campo descrição focado");
        });
        
    } else {
        console.log("ERRO: Campo descrição não encontrado!");
    }

    // Formulário de perfil (trabalhador e cliente)
    const formPerfil = document.getElementById("perfilForm");
    if (formPerfil) {
        console.log('Formulário de perfil encontrado e configurado');
        formPerfil.addEventListener("submit", (e) => {
            e.preventDefault();
            salvarPerfil();
        });
    } else {
        console.log('Formulário de perfil NÃO encontrado');
    }

    // Botão de editar perfil
    const btnEditarPerfil = document.getElementById("btnEditarPerfil");
    if (btnEditarPerfil) {
        console.log('Botão de editar perfil encontrado e configurado');
        btnEditarPerfil.addEventListener("click", (e) => {
            e.preventDefault();
            toggleEditMode();
        });
    } else {
        console.log('Botão de editar perfil NÃO encontrado');
    }

    // Botão de cancelar edição
    const btnCancelarEdicao = document.getElementById("btnCancelarEdicao");
    if (btnCancelarEdicao) {
        console.log('Botão de cancelar edição encontrado e configurado');
        btnCancelarEdicao.addEventListener("click", (e) => {
            e.preventDefault();
            cancelarEdicao();
        });
    } else {
        console.log('Botão de cancelar edição NÃO encontrado');
    }

    // ===========================================
    // CONFIGURAÇÃO DE CAMPOS DINÂMICOS
    // ===========================================
    
    console.log('Configurando campos dinâmicos...');
    
    const tipoContaSelect = document.getElementById("tipoConta");
    const camposCliente = document.getElementById("camposCliente");
    const camposPrestador = document.getElementById("camposPrestador");
    const camposEndereco = document.getElementById("camposEndereco");

    if (tipoContaSelect) {
        console.log('Select de tipo de conta encontrado e configurado');
        tipoContaSelect.addEventListener("change", (e) => {
            const tipo = e.target.value;
            console.log('Tipo de conta alterado para:', tipo);
            
            // Esconder todos os campos
            if (camposCliente) camposCliente.style.display = 'none';
            if (camposPrestador) camposPrestador.style.display = 'none';
            if (camposEndereco) camposEndereco.style.display = 'none';

            // Mostrar campos conforme tipo
            if (tipo === 'cliente') {
                if (camposCliente) camposCliente.style.display = 'block';
                if (camposEndereco) camposEndereco.style.display = 'block';
            } else if (tipo === 'trabalhador') {
                if (camposPrestador) camposPrestador.style.display = 'block';
                if (camposEndereco) camposEndereco.style.display = 'block';
            }
        });
    } else {
        console.log('Select de tipo de conta NÃO encontrado');
    }

    // ===========================================
    // FUNCIONALIDADE DE DETALHES (EXISTENTE)
    // ===========================================
    
    console.log('Configurando funcionalidade de detalhes...');
    
    const detailButtons = document.querySelectorAll('.btn-details');
    console.log('Botões de detalhes encontrados:', detailButtons.length);
    detailButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetId = button.getAttribute('data-target');
            const targetElement = document.getElementById(targetId);
            console.log('Botão de detalhes clicado:', targetId);

            if (targetElement) {
                // Fechar outros detalhes abertos
                document.querySelectorAll('.provider-details.active').forEach(openDetails => {
                    if (openDetails !== targetElement) {
                        openDetails.classList.remove('active');
                        const openButton = document.querySelector(`[data-target="${openDetails.id}"]`);
                        if (openButton) openButton.textContent = 'Ver Perfil';
                    }
                });
                
                targetElement.classList.toggle('active');

                if (targetElement.classList.contains('active')) {
                    button.textContent = "Esconder Detalhes";
                } else {
                    button.textContent = "Ver Perfil";
                }
            }
        });
    });


    // ===========================================
    // ATUALIZAÇÃO AUTOMÁTICA DE SERVIÇOS
    // ===========================================
    
    // Atualizar lista de serviços a cada 30 segundos (simulação de tempo real)
    // Apenas se estiver na página correta e logado como trabalhador
    if (window.location.pathname.includes('home-prestador.html')) {
        const usuarioLogado = JSON.parse(localStorage.getItem('usuarioLogado') || 'null');
        if (usuarioLogado && usuarioLogado.tipo === 'trabalhador') {
            setInterval(() => {
                // Verificar se ainda está na página correta antes de atualizar
                if (window.location.pathname.includes('home-prestador.html')) {
                    carregarServicosTrabalhador();
                }
            }, 30000); // 30 segundos em vez de 5
        }
    }
});

// ===========================================
// 🔍 FUNCIONALIDADES DE BUSCA AVANÇADA
// ===========================================

function setupAdvancedSearch() {
    // Busca na home do cliente
    if (window.location.pathname.includes('home-cliente.html') || window.location.href.includes('home-cliente.html')) {
        const clientSearchInput = document.getElementById('searchInput') || document.querySelector('.search-bar input');
        const clientSearchButton = document.getElementById('searchButton') || document.querySelector('.search-bar button');
        
        if (clientSearchInput) {
            // Busca em tempo real enquanto digita
            clientSearchInput.addEventListener('input', debounce(performClientSearch, 300));
            
            // Busca ao pressionar Enter
            clientSearchInput.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    performClientSearch();
                }
            });
        }
        
        if (clientSearchButton) {
            clientSearchButton.addEventListener('click', function(e) {
                e.preventDefault();
                performClientSearch();
            });
        }
        
        // Filtros na sidebar do cliente
        const filterCheckboxes = document.querySelectorAll('.filter-group input[type="checkbox"]');
        filterCheckboxes.forEach(checkbox => {
            checkbox.addEventListener('change', performClientSearch);
        });
    }
    
    // Busca na home do prestador
    if (window.location.pathname.includes('home-prestador.html') || window.location.href.includes('home-prestador.html')) {
        const prestadorSearchInput = document.getElementById('searchInput') || document.querySelector('.search-bar input');
        const prestadorSearchButton = document.getElementById('searchButton') || document.querySelector('.search-bar button');
        
        if (prestadorSearchInput) {
            // Busca em tempo real enquanto digita
            prestadorSearchInput.addEventListener('input', debounce(performPrestadorSearch, 300));
            
            // Busca ao pressionar Enter
            prestadorSearchInput.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    performPrestadorSearch();
                }
            });
        }
        
        if (prestadorSearchButton) {
            prestadorSearchButton.addEventListener('click', function(e) {
                e.preventDefault();
                performPrestadorSearch();
            });
        }
    }
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function performClientSearch() {
    const searchInput = document.getElementById('searchInput') || document.querySelector('.search-bar input');
    const searchTerm = searchInput?.value.toLowerCase().trim() || '';
    const providerCards = document.querySelectorAll('.provider-card');
    
    // Obter filtros ativos
    const activeFilters = getActiveFilters();
    
    providerCards.forEach(card => {
        const providerName = card.querySelector('h3')?.textContent.toLowerCase() || '';
        const providerDescription = card.querySelector('p')?.textContent.toLowerCase() || '';
        const providerMeta = card.querySelector('.provider-meta')?.textContent.toLowerCase() || '';
        const providerDetails = card.querySelector('.provider-details')?.textContent.toLowerCase() || '';
        
        const matchesSearch = !searchTerm || 
            providerName.includes(searchTerm) || 
            providerDescription.includes(searchTerm) ||
            providerMeta.includes(searchTerm) ||
            providerDetails.includes(searchTerm);
        
        const matchesFilters = matchesActiveFilters(card, activeFilters);
        
        if (matchesSearch && matchesFilters) {
            card.style.display = 'block';
            card.style.animation = 'slideInUp 0.2s ease-out';
        } else {
            card.style.display = 'none';
        }
    });
    
    updateSearchResults();
    
    // Atualizar título da busca
    const searchTitle = document.getElementById('search-title');
    if (searchTitle) {
        if (searchTerm) {
            searchTitle.textContent = `Resultados para "${searchTerm}"`;
        } else {
            searchTitle.textContent = 'Todos os Prestadores';
        }
    }
}

function performPrestadorSearch() {
    const searchInput = document.getElementById('searchInput') || document.querySelector('.search-bar input');
    const searchTerm = searchInput?.value.toLowerCase().trim() || '';
    const taskCards = document.querySelectorAll('.task-card');
    
    let visibleCount = 0;
    
    taskCards.forEach(card => {
        const clientName = card.querySelector('h4')?.textContent.toLowerCase() || '';
        const description = card.querySelector('.description-box')?.textContent.toLowerCase() || '';
        const address = card.querySelector('.address')?.textContent.toLowerCase() || '';
        
        // Buscar também por tipo de serviço
        const serviceType = card.querySelector('.description-box p strong')?.textContent.toLowerCase() || '';
        const serviceTypeText = serviceType.replace('serviço:', '').trim();
        
        const matchesSearch = !searchTerm || 
            clientName.includes(searchTerm) || 
            description.includes(searchTerm) ||
            address.includes(searchTerm) ||
            serviceTypeText.includes(searchTerm);
        
        if (matchesSearch) {
            card.style.display = 'block';
            card.style.animation = 'slideInUp 0.2s ease-out';
            visibleCount++;
        } else {
            card.style.display = 'none';
        }
    });
    
    // Atualizar mensagem de resultados
    const headerContent = document.querySelector('.header-content h1');
    if (headerContent && searchTerm) {
        headerContent.textContent = `Tarefas Pendentes ${visibleCount > 0 ? `(${visibleCount} encontradas)` : '(nenhuma encontrada)'}`;
    } else if (headerContent) {
        headerContent.textContent = 'Tarefas Pendentes';
    }
}

function getActiveFilters() {
    const filters = {
        distance: [],
        rating: [],
        availability: []
    };
    
    const filterGroups = document.querySelectorAll('.filter-group');
    filterGroups.forEach(group => {
        const label = group.querySelector('label')?.textContent.toLowerCase();
        const checkboxes = group.querySelectorAll('input[type="checkbox"]:checked');
        
        if (label?.includes('distância')) {
            filters.distance = Array.from(checkboxes).map(cb => cb.nextSibling.textContent.trim());
        } else if (label?.includes('classificação')) {
            filters.rating = Array.from(checkboxes).map(cb => cb.nextSibling.textContent.trim());
        } else if (label?.includes('disponibilidade')) {
            filters.availability = Array.from(checkboxes).map(cb => cb.nextSibling.textContent.trim());
        }
    });
    
    return filters;
}

function matchesActiveFilters(card, filters) {
    // Implementar lógica de filtros baseada nos dados do card
    // Por enquanto, retorna true para todos os cards
    return true;
}

function updateSearchResults() {
    const visibleCards = document.querySelectorAll('.provider-card[style*="block"], .provider-card:not([style*="none"])');
    const resultsCountElement = document.getElementById('results-count');
    
    if (resultsCountElement) {
        const count = visibleCards.length;
        resultsCountElement.textContent = `Encontramos ${count} resultado${count !== 1 ? 's' : ''} de prestadores para você.`;
    }
}

// ===========================================
// 🧭 MELHORIAS DE NAVEGAÇÃO
// ===========================================

function setupNavigationEnhancements() {
    // Adicionar breadcrumbs dinâmicos
    addBreadcrumbs();
    
    // Melhorar estados ativos da navegação
    updateActiveNavigation();
    
}

function addBreadcrumbs() {
    const currentPage = window.location.pathname.split('/').pop();
    const breadcrumbMap = {
        'recuperar.html': 'Recuperar Senha'
    };
    
    // Não mostrar breadcrumbs em páginas de login, cadastro, prestador, recuperação e páginas do cliente
    const pagesWithoutBreadcrumbs = ['login.html', 'cadastro.html', 'home-prestador.html', 'perfil-prestador.html', 'historico-prestador.html', 'recuperar.html', 'home-cliente.html', 'perfil-cliente.html', 'historico-cliente.html', 'criar-solicitacao.html'];
    if (pagesWithoutBreadcrumbs.includes(currentPage)) {
        return;
    }
    
    const breadcrumbText = breadcrumbMap[currentPage];
    if (breadcrumbText && !document.querySelector('.breadcrumbs')) {
        const breadcrumb = document.createElement('nav');
        breadcrumb.className = 'breadcrumbs';
        breadcrumb.innerHTML = `
            <a href="home-cliente.html" style="color: var(--primary-color); text-decoration: none;">HelpUP</a>
            <span style="margin: 0 8px; color: var(--text-muted);">></span>
            <span style="color: var(--text-dark);">${breadcrumbText}</span>
        `;
        breadcrumb.style.cssText = `
            padding: 10px 20px;
            background-color: var(--bg-white);
            border-bottom: 1px solid var(--border-color);
            font-size: 0.9rem;
            animation: slideInDown 0.2s ease-out;
        `;
        
        const body = document.body;
        const firstChild = body.firstChild;
        body.insertBefore(breadcrumb, firstChild);
    }
}

function updateActiveNavigation() {
    const currentPage = window.location.pathname.split('/').pop();
    
    // Atualizar sidebar do prestador
    const sidebarLinks = document.querySelectorAll('.sidebar-menu a');
    sidebarLinks.forEach(link => {
        link.classList.remove('active');
        const href = link.getAttribute('href');
        if (href === currentPage) {
            link.classList.add('active');
        }
    });
    
    // Atualizar menu do usuário
    const userMenuLinks = document.querySelectorAll('.user-menu a');
    userMenuLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href && href.includes(currentPage)) {
            link.style.color = 'var(--primary-color)';
            link.style.fontWeight = 'bold';
        }
    });
}



// ===========================================
// 🎯 FUNÇÕES GLOBAIS PARA USO EM HTML
// ===========================================
window.logout = logout;
window.aceitarServico = aceitarServico;
window.recusarServico = recusarServico;
window.showNotification = showNotification;
window.showMessage = showMessage;
window.performClientSearch = performClientSearch;
window.performPrestadorSearch = performPrestadorSearch;
window.toggleEditMode = toggleEditMode;
window.cancelarEdicao = cancelarEdicao;
window.salvarPerfil = salvarPerfil;
window.limparPrestadoresExemplo = limparPrestadoresExemplo;
window.limparLocalStorage = limparLocalStorage;
window.carregarPrestadoresCliente = carregarPrestadoresCliente;

// ===========================================
// 🎛️ FUNÇÃO PARA TOGGLE DO MENU DE FILTROS
// ===========================================

function toggleFilterMenu() {
    const filterMenu = document.getElementById('filterMenu');
    
    if (filterMenu) {
        const isActive = filterMenu.classList.contains('active');
        
        if (isActive) {
            // Fechar o menu
            filterMenu.classList.remove('active');
            document.body.style.overflow = ''; // Restaurar scroll
        } else {
            // Abrir o menu
            filterMenu.classList.add('active');
            document.body.style.overflow = 'hidden'; // Prevenir scroll do body
        }
    }
}

// Função para fechar o menu (usada apenas pelo botão X)
function closeFilterMenu() {
    const filterMenu = document.getElementById('filterMenu');
    
    if (filterMenu) {
        filterMenu.classList.remove('active');
        document.body.style.overflow = '';
    }
}

// Tornar a função globalmente disponível
window.toggleFilterMenu = toggleFilterMenu;

// ===========================================
// 🔍 FUNCIONALIDADE DE FILTROS INTERATIVOS
// ===========================================

// Dados dos prestadores (simulados)
const providersData = [
    {
        id: 1,
        name: "Alessandra Pereira",
        specialty: "eletricista",
        distance: 2.3,
        rating: 4,
        availability: ["today", "week"],
        description: "Olá, sou eletricista há mais de 10 anos, focada em segurança e qualidade.",
        areas: "Instalação de tomadas, reparos em disjuntores e fiação.",
        price: "R$ 80 - R$ 150"
    },
    {
        id: 2,
        name: "José Fernandes",
        specialty: "eletricista",
        distance: 5,
        rating: 5,
        availability: ["week", "weekend"],
        description: "Atuo há mais de 10 anos na área e resolvo qualquer situação rapidamente.",
        areas: "Reparos elétricos gerais, substituição de lâmpadas, aterramento.",
        price: "R$ 70 - R$ 140"
    }
];

// Função para aplicar filtros
function applyFilters() {
    console.log('Aplicando filtros...');
    const activeFilters = getActiveFilters();
    console.log('Filtros ativos:', activeFilters);
    
    const filteredProviders = filterProviders(activeFilters);
    console.log('Prestadores filtrados:', filteredProviders);
    
    updateResultsDisplay(filteredProviders);
    updateResultsCount(filteredProviders.length);
    
    // Fechar o menu após aplicar filtros
    toggleFilterMenu();
}

// Função para obter filtros ativos
function getActiveFilters() {
    const filters = {
        distance: [],
        rating: [],
        availability: []
    };
    
    // Verificar filtros de distância
    const distanceFilters = document.querySelectorAll('input[data-filter="distance"]:checked');
    distanceFilters.forEach(filter => {
        filters.distance.push(filter.dataset.value);
    });
    
    // Verificar filtros de classificação
    const ratingFilters = document.querySelectorAll('input[data-filter="rating"]:checked');
    ratingFilters.forEach(filter => {
        filters.rating.push(parseInt(filter.dataset.value));
    });
    
    // Verificar filtros de disponibilidade
    const availabilityFilters = document.querySelectorAll('input[data-filter="availability"]:checked');
    availabilityFilters.forEach(filter => {
        filters.availability.push(filter.dataset.value);
    });
    
    return filters;
}

// Função para filtrar prestadores
function filterProviders(activeFilters) {
    return providersData.filter(provider => {
        // Filtro por distância
        if (activeFilters.distance.length > 0) {
            const distanceMatch = activeFilters.distance.some(filter => {
                switch(filter) {
                    case '5':
                        return provider.distance < 5;
                    case '20':
                        return provider.distance >= 10 && provider.distance <= 20;
                    case '20plus':
                        return provider.distance > 20;
                    default:
                        return true;
                }
            });
            if (!distanceMatch) return false;
        }
        
        // Filtro por classificação
        if (activeFilters.rating.length > 0) {
            const ratingMatch = activeFilters.rating.some(filterRating => {
                return provider.rating >= filterRating;
            });
            if (!ratingMatch) return false;
        }
        
        // Filtro por disponibilidade
        if (activeFilters.availability.length > 0) {
            const availabilityMatch = activeFilters.availability.some(filterAvailability => {
                return provider.availability.includes(filterAvailability);
            });
            if (!availabilityMatch) return false;
        }
        
        return true;
    });
}

// Função para atualizar a exibição dos resultados
function updateResultsDisplay(filteredProviders) {
    console.log('Atualizando exibição dos resultados...');
    const providerCards = document.querySelectorAll('.provider-card');
    console.log('Cards encontrados:', providerCards.length);
    
    providerCards.forEach((card, index) => {
        const cardDistance = parseFloat(card.dataset.distance);
        const cardRating = parseInt(card.dataset.rating);
        const cardAvailability = card.dataset.availability ? card.dataset.availability.split(',') : [];
        
        console.log(`Card ${index}:`, { cardDistance, cardRating, cardAvailability });
        
        // Verificar se o card corresponde aos filtros
        const shouldShow = filteredProviders.some(provider => {
            return provider.distance === cardDistance && 
                   provider.rating === cardRating &&
                   JSON.stringify(provider.availability.sort()) === JSON.stringify(cardAvailability.sort());
        });
        
        console.log(`Card ${index} deve ser mostrado:`, shouldShow);
        
        if (shouldShow) {
            card.style.display = 'block';
            card.classList.remove('filtered-out');
            card.classList.add('filtered-in');
        } else {
            card.style.display = 'none';
            card.classList.add('filtered-out');
            card.classList.remove('filtered-in');
        }
    });
}

// Função para atualizar contador de resultados
function updateResultsCount(count) {
    const resultsCountElement = document.getElementById('results-count');
    if (resultsCountElement) {
        resultsCountElement.textContent = `Encontramos ${count} resultado${count !== 1 ? 's' : ''} de prestadores para você.`;
    }
}

// Função para limpar filtros
function clearFilters() {
    console.log('Limpando filtros...');
    
    // Desmarcar todos os checkboxes
    const allCheckboxes = document.querySelectorAll('.filter-menu-sidebar input[type="checkbox"]');
    allCheckboxes.forEach(checkbox => {
        checkbox.checked = false;
    });
    
    // Mostrar todos os cards
    const providerCards = document.querySelectorAll('.provider-card');
    providerCards.forEach(card => {
        card.style.display = 'block';
        card.classList.remove('filtered-out', 'filtered-in');
    });
    
    // Atualizar contador
    updateResultsCount(providerCards.length);
    
    // Fechar o menu
    toggleFilterMenu();
}

// Função para configurar eventos dos filtros
function setupFilterEvents() {
    console.log('Configurando eventos dos filtros...');
    
    // Adicionar eventos aos checkboxes
    const checkboxes = document.querySelectorAll('.filter-menu-sidebar input[type="checkbox"]');
    checkboxes.forEach(checkbox => {
        checkbox.addEventListener('change', function(e) {
            console.log('Checkbox alterado:', this.id, this.checked);
        });
        
        checkbox.addEventListener('click', function(e) {
            console.log('Checkbox clicado:', this.id);
        });
    });
    
    // Garantir que os botões sejam clicáveis
    const applyBtn = document.querySelector('.btn-apply-filters');
    const clearBtn = document.querySelector('.btn-clear-filters');
    
    if (applyBtn) {
        applyBtn.addEventListener('click', function(e) {
            e.preventDefault();
            console.log('Botão aplicar clicado');
            applyFilters();
        });
    }
    
    if (clearBtn) {
        clearBtn.addEventListener('click', function(e) {
            e.preventDefault();
            console.log('Botão limpar clicado');
            clearFilters();
        });
    }
}

// Configurar eventos quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', function() {
    // Aguardar um pouco para garantir que o menu esteja renderizado
    setTimeout(setupFilterEvents, 500);
});

// ===========================================
// 💬 FUNCIONALIDADES DE CHAT
// ===========================================

// Função para criar conversa automática quando serviço é aceito
async function criarConversaAutomatica(servicoId, servico) {
    try {
        // Normalizar nomes de campos (pode vir do banco como snake_case ou camelCase)
        const clienteNome = servico.cliente_nome || servico.clienteNome;
        const clienteId = servico.cliente_id || servico.clienteId;
        const trabalhadorId = servico.trabalhador_id || servico.trabalhadorId;
        const trabalhadorNome = servico.trabalhador_nome || servico.trabalhadorNome;
        const tipoServico = servico.tipo_servico || servico.tipoServico;
        
        // Criar conversa via API
        await API.conversas.criar({
            servicoId: servicoId,
            clienteId: clienteId,
            clienteNome: clienteNome,
            trabalhadorId: trabalhadorId,
            trabalhadorNome: trabalhadorNome,
            tipoServico: tipoServico
        });
        
        // Criar mensagem inicial do prestador
        await API.mensagens.criar({
            servicoId: servicoId,
            texto: `Olá ${clienteNome}! Aceitei sua solicitação de ${tipoServico}. Como posso ajudá-lo?`,
            remetente: 'trabalhador',
            remetenteId: trabalhadorId,
            remetenteNome: trabalhadorNome
        });
        
        console.log('Conversa criada automaticamente via API');
    } catch (error) {
        console.error('Erro ao criar conversa automática:', error);
    }
}

// Função para criar mensagens de exemplo quando um serviço é aceito
async function criarMensagemInicial(servicoId, tipoUsuario) {
    try {
        const servico = await API.servicos.buscarPorId(servicoId);
        if (!servico) return;

        const tipoServico = servico.tipo_servico || servico.tipoServico;
        const clienteId = servico.cliente_id || servico.clienteId;
        const clienteNome = servico.cliente_nome || servico.clienteNome;
        const trabalhadorId = servico.trabalhador_id || servico.trabalhadorId;
        const trabalhadorNome = servico.trabalhador_nome || servico.trabalhadorNome;

        const texto = tipoUsuario === 'cliente' 
            ? `Olá! Criei uma solicitação para ${tipoServico}. Podemos conversar sobre os detalhes?`
            : `Olá! Aceitei sua solicitação de ${tipoServico}. Como posso ajudá-lo?`;

        await API.mensagens.criar({
            servicoId: servicoId,
            texto: texto,
            remetente: tipoUsuario,
            remetenteId: tipoUsuario === 'cliente' ? clienteId : trabalhadorId,
            remetenteNome: tipoUsuario === 'cliente' ? clienteNome : trabalhadorNome
        });
    } catch (error) {
        console.error('Erro ao criar mensagem inicial:', error);
    }
}

// Função para atualizar a última mensagem na lista de conversas
function atualizarUltimaMensagem(servicoId, texto, hora) {
    const conversationItems = document.querySelectorAll('.conversation-item');
    conversationItems.forEach(item => {
        if (item.getAttribute('data-servico-id') === servicoId.toString()) {
            const lastMessageElement = item.querySelector('.last-message');
            if (lastMessageElement) {
                lastMessageElement.textContent = texto.length > 30 ? texto.substring(0, 30) + '...' : texto;
            }
        }
    });
}

// Função para mostrar notificação de nova mensagem
function mostrarNotificacaoMensagem(remetenteNome, texto) {
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(`Nova mensagem de ${remetenteNome}`, {
            body: texto,
            icon: '/favicon.ico'
        });
    }
}

// Função para solicitar permissão de notificação
function solicitarPermissaoNotificacao() {
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
    }
}

// Função para simular mensagens automáticas do prestador
async function simularRespostaPrestador(servicoId) {
    try {
        const servico = await API.servicos.buscarPorId(servicoId);
        if (!servico) return;

        const trabalhadorId = servico.trabalhador_id || servico.trabalhadorId;
        const trabalhadorNome = servico.trabalhador_nome || servico.trabalhadorNome;

        const respostasPossiveis = [
            "Entendi! Vou verificar a disponibilidade.",
            "Perfeito! Posso fazer esse serviço para você.",
            "Qual seria o melhor horário para você?",
            "Posso passar hoje à tarde, se for conveniente.",
            "Vou preparar o orçamento e te envio em breve.",
            "Ótimo! Vou levar as ferramentas necessárias.",
            "Combinado! Nos vemos no horário agendado.",
            "Alguma dúvida sobre o serviço?"
        ];

        const respostaAleatoria = respostasPossiveis[Math.floor(Math.random() * respostasPossiveis.length)];
        
        setTimeout(async () => {
            try {
                await API.mensagens.criar({
                    servicoId: servicoId,
                    texto: respostaAleatoria,
                    remetente: 'trabalhador',
                    remetenteId: trabalhadorId,
                    remetenteNome: trabalhadorNome
                });

                // Atualizar interface se a conversa estiver ativa
                const activeConversation = document.querySelector('.conversation-item.active');
                if (activeConversation && activeConversation.getAttribute('data-servico-id') === servicoId.toString()) {
                    if (typeof carregarMensagens === 'function') {
                        await carregarMensagens(servicoId);
                    }
                }

                // Atualizar última mensagem na interface
                const conversationItem = document.querySelector(`[data-servico-id="${servicoId}"]`);
                if (conversationItem) {
                    const lastMessageElement = conversationItem.querySelector('.last-message');
                    if (lastMessageElement) {
                        const textoPreview = respostaAleatoria.length > 30 ? respostaAleatoria.substring(0, 30) + '...' : respostaAleatoria;
                        lastMessageElement.textContent = textoPreview;
                    }
                }
            } catch (error) {
                console.error('Erro ao enviar mensagem simulada:', error);
            }
        }, Math.random() * 10000 + 5000); // Entre 5 e 15 segundos
    } catch (error) {
        console.error('Erro ao simular resposta:', error);
    }
}

// Função para adicionar link de chat nas páginas principais
function adicionarLinksChat() {
    const usuarioLogado = API.session.getUsuario();
    if (!usuarioLogado) return;

    // Adicionar link de chat no menu do cliente
    if (usuarioLogado.tipo === 'cliente') {
        const userMenu = document.querySelector('.user-menu');
        if (userMenu && !document.querySelector('.chat-link')) {
            const chatLink = document.createElement('a');
            chatLink.href = 'chat-cliente.html';
            chatLink.className = 'chat-link';
            chatLink.innerHTML = `
                <span class="material-icons">chat</span>
                Chat
            `;
            userMenu.appendChild(chatLink);
        }
    }
}

// Função para verificar se há mensagens não lidas
async function verificarMensagensNaoLidas() {
    const usuarioLogado = API.session.getUsuario();
    if (!usuarioLogado) return;

    try {
        const totalNaoLidas = await API.mensagens.contarNaoLidas(usuarioLogado.id, usuarioLogado.tipo);

        // Adicionar indicador visual de mensagens não lidas
        const chatLink = document.querySelector('.chat-link');
        if (chatLink) {
            // Remover badge existente
            const badgeExistente = chatLink.querySelector('.unread-badge');
            if (badgeExistente) {
                badgeExistente.remove();
            }

            if (totalNaoLidas > 0) {
                const badge = document.createElement('span');
                badge.className = 'unread-badge';
                badge.textContent = totalNaoLidas;
                badge.style.cssText = `
                    background-color: #ff3333;
                    color: white;
                    border-radius: 50%;
                    padding: 2px 6px;
                    font-size: 0.7rem;
                    font-weight: bold;
                    margin-left: 5px;
                `;
                chatLink.appendChild(badge);
            }
        }
    } catch (error) {
        console.error('Erro ao verificar mensagens não lidas:', error);
    }
}

// Tornar as funções globalmente disponíveis
window.applyFilters = applyFilters;
window.clearFilters = clearFilters;
window.setupFilterEvents = setupFilterEvents;
window.closeFilterMenu = closeFilterMenu;
window.criarMensagemInicial = criarMensagemInicial;
window.simularRespostaPrestador = simularRespostaPrestador;
window.adicionarLinksChat = adicionarLinksChat;
window.verificarMensagensNaoLidas = verificarMensagensNaoLidas;
window.criarConversaAutomatica = criarConversaAutomatica;