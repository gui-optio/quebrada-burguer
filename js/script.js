function escreverDataAtual() {
    const elemento = document.querySelector('.dataAtual');
    if (!elemento) return;

    const data = new Date();
    const diaSemana = ['Domingo', 'Segunda-Feira', 'Terça-Feira', 'Quarta-Feira', 'Quinta-Feira', 'Sexta-Feira', 'Sábado'];
    const mes = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

    elemento.textContent = `${diaSemana[data.getDay()]}, ${data.getDate()} de ${mes[data.getMonth()]} de ${data.getFullYear()}`;
}

function alternarMenu() {
    document.querySelector('nav').classList.toggle('aberto');
}

function abrirDetalhes(nome, img, desc) {
    const url = `pop.produtos.html?produto=${encodeURIComponent(nome)}&imagem=${encodeURIComponent(img)}&descricao=${encodeURIComponent(desc)}`;
    window.open(url, '_blank', 'width=800,height=700');
}

const CARRINHO_KEY = 'quebrada_burguer_carrinho';

function obterCarrinho() {
    const dados = localStorage.getItem(CARRINHO_KEY);
    return dados ? JSON.parse(dados) : [];
}

function salvarCarrinho(carrinho) {
    localStorage.setItem(CARRINHO_KEY, JSON.stringify(carrinho));
}

function adicionarAoCarrinho(nome, preco, imagem) {
    const carrinho = obterCarrinho();
    const existente = carrinho.find(item => item.nome === nome);

    if (existente) {
        existente.quantidade += 1;
    } else {
        carrinho.push({ nome, preco, imagem, quantidade: 1 });
    }

    salvarCarrinho(carrinho);
    atualizarContadorCarrinho();
    renderizarCarrinho();
    mostrarNotificacao(`${nome} adicionado ao carrinho!`);
}

function removerDoCarrinho(nome) {
    const carrinho = obterCarrinho().filter(item => item.nome !== nome);
    salvarCarrinho(carrinho);
    atualizarContadorCarrinho();
    renderizarCarrinho();
}

function alterarQuantidade(nome, delta) {
    const carrinho = obterCarrinho();
    const item = carrinho.find(i => i.nome === nome);
    if (!item) return;

    item.quantidade += delta;
    if (item.quantidade <= 0) {
        removerDoCarrinho(nome);
        return;
    }

    salvarCarrinho(carrinho);
    atualizarContadorCarrinho();
    renderizarCarrinho();
}

function limparCarrinho() {
    salvarCarrinho([]);
    atualizarContadorCarrinho();
    renderizarCarrinho();
}

function atualizarContadorCarrinho() {
    const contador = document.querySelector('.carrinho-contador');
    if (!contador) return;

    const total = obterCarrinho().reduce((soma, item) => soma + item.quantidade, 0);
    contador.textContent = total;
    contador.style.display = total > 0 ? 'flex' : 'none';
}

function calcularTotal(carrinho) {
    return carrinho.reduce((soma, item) => soma + item.preco * item.quantidade, 0);
}

function formatarPreco(valor) {
    return `R$ ${valor.toFixed(2).replace('.', ',')}`;
}

function renderizarCarrinho() {
    const lista = document.querySelector('.carrinho-itens');
    const totalElemento = document.querySelector('.carrinho-total-valor');
    if (!lista || !totalElemento) return;

    const carrinho = obterCarrinho();

    if (carrinho.length === 0) {
        lista.innerHTML = '<p class="carrinho-vazio">Seu carrinho tá vazio. Bora pedir um lanche! 🍔</p>';
        totalElemento.textContent = formatarPreco(0);
        return;
    }

    lista.innerHTML = carrinho.map(item => `
        <div class="carrinho-item">
            <img src="${item.imagem}" alt="${item.nome}">
            <div class="carrinho-item-info">
                <h4>${item.nome}</h4>
                <span class="carrinho-item-preco">${formatarPreco(item.preco)}</span>
                <div class="carrinho-quantidade">
                    <button onclick="alterarQuantidade('${item.nome.replace(/'/g, "\\'")}', -1)">−</button>
                    <span>${item.quantidade}</span>
                    <button onclick="alterarQuantidade('${item.nome.replace(/'/g, "\\'")}', 1)">+</button>
                </div>
            </div>
            <button class="carrinho-remover" onclick="removerDoCarrinho('${item.nome.replace(/'/g, "\\'")}')" aria-label="Remover item">
                <i class="fa-solid fa-trash"></i>
            </button>
        </div>
    `).join('');

    totalElemento.textContent = formatarPreco(calcularTotal(carrinho));
}

function abrirCarrinho() {
    document.querySelector('.carrinho-painel').classList.add('aberto');
    document.querySelector('.carrinho-overlay').classList.add('aberto');
    renderizarCarrinho();
}

function fecharCarrinho() {
    document.querySelector('.carrinho-painel').classList.remove('aberto');
    document.querySelector('.carrinho-overlay').classList.remove('aberto');
}

function finalizarPedidoWhatsApp() {
    const carrinho = obterCarrinho();
    if (carrinho.length === 0) {
        mostrarNotificacao('Adicione algum lanche antes de finalizar! 😉');
        return;
    }

    let mensagem = '🍔 *Pedido Quebrada Burguer*\n\n';
    carrinho.forEach(item => {
        mensagem += `• ${item.quantidade}x ${item.nome} — ${formatarPreco(item.preco * item.quantidade)}\n`;
    });
    mensagem += `\n*Total: ${formatarPreco(calcularTotal(carrinho))}*`;

    const url = `https://wa.me/5511948448765?text=${encodeURIComponent(mensagem)}`;
    window.open(url, '_blank');
}

let notificacaoTimer = null;

function mostrarNotificacao(texto) {
    let toast = document.querySelector('.notificacao');
    if (!toast) {
        toast = document.createElement('div');
        toast.className = 'notificacao';
        document.body.appendChild(toast);
    }

    toast.textContent = texto;
    toast.classList.add('visivel');

    clearTimeout(notificacaoTimer);
    notificacaoTimer = setTimeout(() => {
        toast.classList.remove('visivel');
    }, 2500);
}

function ativarAnimacoesScroll() {
    const elementos = document.querySelectorAll('.fade-in');
    if (elementos.length === 0) return;

    const observador = new IntersectionObserver((entradas) => {
        entradas.forEach(entrada => {
            if (entrada.isIntersecting) {
                entrada.target.classList.add('visivel');
                observador.unobserve(entrada.target);
            }
        });
    }, { threshold: 0.15 });

    elementos.forEach(el => observador.observe(el));
}

function configurarVoltarTopo() {
    const botao = document.querySelector('.voltar-topo');
    if (!botao) return;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 500) {
            botao.classList.add('visivel');
        } else {
            botao.classList.remove('visivel');
        }
    });

    botao.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

document.addEventListener('DOMContentLoaded', () => {
    escreverDataAtual();
    atualizarContadorCarrinho();
    ativarAnimacoesScroll();
    configurarVoltarTopo();

    const overlay = document.querySelector('.carrinho-overlay');
    if (overlay) overlay.addEventListener('click', fecharCarrinho);
});
