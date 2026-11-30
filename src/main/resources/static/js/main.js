(() => {
    'use strict';

    // 1. MÁSCARA VISUAL DE CPF (000.000.000-00)
    const formatarCpf = (valor) => {
        const digitos = valor.replace(/\D/g, '').slice(0, 11);
        return digitos
            .replace(/(\d{3})(\d)/, '$1.$2')
            .replace(/(\d{3})(\d)/, '$1.$2')
            .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    };

    document.querySelectorAll('input[name="cpf"]').forEach((input) => {
        if (input.value) {
            input.value = formatarCpf(input.value);
        }
        input.addEventListener('input', (event) => {
            event.target.value = formatarCpf(event.target.value);
        });
    });

    // 2. FILTRO EM TEMPO REAL NA LISTA DE PACIENTES (NOME OU CPF)
    const campoBusca = document.querySelector('input[name="termoBusca"]');
    if (campoBusca) {
        const linhasPacientes = Array.from(document.querySelectorAll('tbody tr[data-cpf]'));
        campoBusca.addEventListener('input', (event) => {
            const termo = event.target.value.trim().toLowerCase();
            const termoDigitos = termo.replace(/\D/g, '');

            linhasPacientes.forEach((linha) => {
                const nome = (linha.cells[0]?.textContent || '').toLowerCase();
                const cpf = (linha.dataset.cpf || '').toLowerCase();
                const cpfDigitos = cpf.replace(/\D/g, '');

                const combinaNome = nome.includes(termo);
                const combinaCpf =
                    cpf.includes(termo) ||
                    (termoDigitos.length > 0 && cpfDigitos.includes(termoDigitos));

                linha.style.display = !termo || combinaNome || combinaCpf ? '' : 'none';
            });
        });
    }

    // 2.1. MODAL DE DUPLA CONFIRMAÇÃO PARA EXCLUIR PACIENTE
    const modalExcluir = document.getElementById('modal-excluir-paciente');
    if (modalExcluir) {
        const formExcluir = document.getElementById('form-excluir-paciente');
        const nomeExcluir = document.getElementById('nome-paciente-excluir');
        const checkConfirmar = document.getElementById('confirmar-exclusao-check');
        const btnConfirmar = document.getElementById('btn-confirmar-exclusao');

        modalExcluir.addEventListener('click', (event) => {
            const rect = modalExcluir.getBoundingClientRect();
            const clicouFora =
                event.clientX < rect.left ||
                event.clientX > rect.right ||
                event.clientY < rect.top ||
                event.clientY > rect.bottom;
            if (clicouFora) modalExcluir.close();
        });

        checkConfirmar?.addEventListener('change', () => {
            if (btnConfirmar) btnConfirmar.disabled = !checkConfirmar.checked;
        });

        document.querySelectorAll('[data-excluir-paciente]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const id = btn.dataset.pacienteId;
                const nome = btn.dataset.pacienteNome || '';
                if (formExcluir) formExcluir.action = `/pacientes/${id}/excluir`;
                if (nomeExcluir) nomeExcluir.textContent = nome;
                if (checkConfirmar) checkConfirmar.checked = false;
                if (btnConfirmar) btnConfirmar.disabled = true;
                modalExcluir.showModal();
            });
        });
    }

    // 2.2. IMPRESSÃO / PDF DE CONSULTA INDIVIDUAL
    document.querySelectorAll('[data-imprimir-consulta]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const cardConsulta = btn.closest('details');
            const secao = btn.closest('section.card');
            if (!cardConsulta || !secao) return;

            cardConsulta.open = true;
            document.querySelectorAll('.print-target').forEach((el) => el.classList.remove('print-target'));
            document.querySelectorAll('.print-section').forEach((el) => el.classList.remove('print-section'));

            cardConsulta.classList.add('print-target');
            secao.classList.add('print-section');

            const limparImpressao = () => {
                cardConsulta.classList.remove('print-target');
                secao.classList.remove('print-section');
            };

            window.addEventListener('afterprint', limparImpressao, { once: true });
            window.print();
        });
    });

    // 3. MODAL DE NOVA CONSULTA: FECHAR AO CLICAR NO BACKDROP + PREVIEW AO VIVO
    const modalConsulta = document.getElementById('modal-consulta');
    if (!modalConsulta) return;

    modalConsulta.addEventListener('click', (event) => {
        const rect = modalConsulta.getBoundingClientRect();
        const clicouFora =
            event.clientX < rect.left ||
            event.clientX > rect.right ||
            event.clientY < rect.top ||
            event.clientY > rect.bottom;

        if (clicouFora) {
            modalConsulta.close();
        }
    });

    const campoPeso = modalConsulta.querySelector('[name="peso"]');
    const campoAltura = modalConsulta.querySelector('[name="altura"]');
    const campoAtividade = modalConsulta.querySelector('[name="fatorAtividade"]');
    const campoObjetivo = modalConsulta.querySelector('[name="objetivo"]');
    const campoSexo =
        modalConsulta.querySelector('[name="sexo"]') ||
        document.querySelector('[name="sexo"]');
    const campoDataNascimento = document.querySelector('[name="dataNascimento"]');

    const outImc = modalConsulta.querySelector('#imc');
    const outTmb = modalConsulta.querySelector('#tmb');
    const outGet = modalConsulta.querySelector('#get');
    const outCarbo = modalConsulta.querySelector('#carboidratos');
    const outProt = modalConsulta.querySelector('#proteinas');
    const outGord = modalConsulta.querySelector('#gorduras');

    const FATORES_ATIVIDADE = {
        SEDENTARIO: 1.2,
        LEVEMENTE_ATIVO: 1.375,
        MODERADAMENTE_ATIVO: 1.55,
        MUITO_ATIVO: 1.725,
    };

    const REGRAS_OBJETIVO = {
        EMAGRECIMENTO: { ajusteKcal: -400, protPorKg: 1.8, gordPorKg: 0.7 },
        MANUTENCAO: { ajusteKcal: 0, protPorKg: 1.8, gordPorKg: 0.9 },
        HIPERTROFIA: { ajusteKcal: 300, protPorKg: 2.0, gordPorKg: 0.9 },
    };

    const calcularIdade = (dataStr) => {
        if (!dataStr) return null;
        const nascimento = new Date(`${dataStr}T00:00:00`);
        if (Number.isNaN(nascimento.getTime())) return null;

        const hoje = new Date();
        let idade = hoje.getFullYear() - nascimento.getFullYear();
        const mes = hoje.getMonth() - nascimento.getMonth();
        if (mes < 0 || (mes === 0 && hoje.getDate() < nascimento.getDate())) {
            idade--;
        }
        return idade >= 0 ? idade : null;
    };

    const limparSaidas = (...campos) => {
        campos.forEach((campo) => {
            if (campo) campo.value = '';
        });
    };

    const atualizarCalculos = () => {
        const peso = parseFloat(campoPeso?.value);
        const alturaCm = parseFloat(campoAltura?.value);

        if (!(peso > 0) || !(alturaCm > 0)) {
            limparSaidas(outImc, outTmb, outGet, outCarbo, outProt, outGord);
            return;
        }

        const alturaM = alturaCm / 100;
        const imc = peso / (alturaM * alturaM);
        if (outImc) outImc.value = imc.toFixed(1).replace('.', ',');

        const sexo = campoSexo?.value;
        const idade = calcularIdade(campoDataNascimento?.value);

        if (!sexo || idade === null) {
            limparSaidas(outTmb, outGet, outCarbo, outProt, outGord);
            return;
        }

        // Fórmula de Mifflin-St Jeor
        const tmb =
            sexo === 'MASCULINO'
                ? 10 * peso + 6.25 * alturaCm - 5 * idade + 5
                : 10 * peso + 6.25 * alturaCm - 5 * idade - 161;

        if (outTmb) outTmb.value = Math.round(tmb);

        const fator = FATORES_ATIVIDADE[campoAtividade?.value];
        const regra = REGRAS_OBJETIVO[campoObjetivo?.value];

        if (!fator || !regra) {
            limparSaidas(outGet, outCarbo, outProt, outGord);
            return;
        }

        const getAjustado = Math.round(tmb * fator + regra.ajusteKcal);
        if (outGet) outGet.value = getAjustado;

        const proteinas = Math.round(peso * regra.protPorKg);
        const gorduras = Math.round(peso * regra.gordPorKg);
        const carboidratos = Math.max(
            0,
            Math.round((getAjustado - proteinas * 4 - gorduras * 9) / 4)
        );

        if (outProt) outProt.value = proteinas;
        if (outGord) outGord.value = gorduras;
        if (outCarbo) outCarbo.value = carboidratos;
    };

    [
        campoPeso,
        campoAltura,
        campoSexo,
        campoAtividade,
        campoObjetivo,
        campoDataNascimento,
    ]
        .filter(Boolean)
        .forEach((campo) => {
            campo.addEventListener('input', atualizarCalculos);
            campo.addEventListener('change', atualizarCalculos);
        });
})();
