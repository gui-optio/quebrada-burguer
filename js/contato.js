function validarEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function mostrarErro(input, mensagem) {
    const grupo = input.parentElement;
    let erro = grupo.querySelector('.erro-msg');
    if (!erro) {
        erro = document.createElement('span');
        erro.className = 'erro-msg';
        input.insertAdjacentElement('afterend', erro);
    }
    erro.textContent = mensagem;
    input.classList.add('invalido');
    input.classList.remove('valido');
}

function limparErro(input) {
    const erro = input.parentElement.querySelector('.erro-msg');
    if (erro) erro.textContent = '';
    input.classList.remove('invalido');
    input.classList.add('valido');
}

function validarCampo(input) {
    const valor = input.value.trim();

    if (!valor) {
        mostrarErro(input, 'Esse campo é obrigatório.');
        return false;
    }

    if (input.type === 'email' && !validarEmail(valor)) {
        mostrarErro(input, 'Digite um e-mail válido (ex: nome@email.com).');
        return false;
    }

    if (input.tagName === 'TEXTAREA' && valor.length < 10) {
        mostrarErro(input, 'A mensagem precisa ter pelo menos 10 caracteres.');
        return false;
    }

    limparErro(input);
    return true;
}

document.addEventListener('DOMContentLoaded', () => {
    const form = document.querySelector('form');
    if (!form) return;

    const campos = form.querySelectorAll('input, textarea');

    campos.forEach(campo => {
        campo.addEventListener('blur', () => validarCampo(campo));
        campo.addEventListener('input', () => {
            if (campo.classList.contains('invalido')) {
                validarCampo(campo);
            }
        });
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        let tudoValido = true;
        campos.forEach(campo => {
            if (!validarCampo(campo)) tudoValido = false;
        });

        if (tudoValido) {
            const sucesso = document.createElement('div');
            sucesso.className = 'mensagem-sucesso';
            sucesso.innerHTML = '<i class="fa-solid fa-circle-check"></i> Mensagem enviada com sucesso! Em breve entraremos em contato. 🍔';
            form.appendChild(sucesso);
            form.reset();
            campos.forEach(c => c.classList.remove('valido'));

            setTimeout(() => sucesso.remove(), 5000);
        }
    });
});
