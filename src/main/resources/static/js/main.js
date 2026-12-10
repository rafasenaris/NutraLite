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

        atualizarResumoPlano();
    };

    // 4. MONTADOR INTERATIVO DE PLANO ALIMENTAR (BASE TACO)
    const BASE_ALIMENTOS_TACO = [
        { id: 1, nome: 'Arroz branco cozido', categoria: 'Cereais', kcal100g: 128, prot100g: 2.5, carb100g: 28.1, gord100g: 0.2, nomeUnidade: 'colher de sopa (25g)', pesoUnidadeG: 25 },
        { id: 2, nome: 'Arroz integral cozido', categoria: 'Cereais', kcal100g: 124, prot100g: 2.6, carb100g: 25.8, gord100g: 1.0, nomeUnidade: 'colher de sopa (25g)', pesoUnidadeG: 25 },
        { id: 3, nome: 'Feijão carioca cozido', categoria: 'Leguminosas', kcal100g: 76, prot100g: 4.8, carb100g: 13.6, gord100g: 0.5, nomeUnidade: 'concha média (80g)', pesoUnidadeG: 80 },
        { id: 4, nome: 'Peito de frango grelhado', categoria: 'Carnes', kcal100g: 159, prot100g: 32.0, carb100g: 0.0, gord100g: 2.5, nomeUnidade: 'filé médio (120g)', pesoUnidadeG: 120 },
        { id: 5, nome: 'Ovo de galinha cozido', categoria: 'Ovos', kcal100g: 146, prot100g: 13.3, carb100g: 0.6, gord100g: 9.5, nomeUnidade: 'unidade (50g)', pesoUnidadeG: 50 },
        { id: 6, nome: 'Patinho moído grelhado', categoria: 'Carnes', kcal100g: 219, prot100g: 35.9, carb100g: 0.0, gord100g: 7.3, nomeUnidade: 'colher de sopa (30g)', pesoUnidadeG: 30 },
        { id: 7, nome: 'Filé de tilápia grelhado', categoria: 'Pescados', kcal100g: 128, prot100g: 26.2, carb100g: 0.0, gord100g: 2.7, nomeUnidade: 'filé médio (120g)', pesoUnidadeG: 120 },
        { id: 8, nome: 'Aveia em flocos', categoria: 'Cereais', kcal100g: 394, prot100g: 13.9, carb100g: 66.6, gord100g: 8.5, nomeUnidade: 'colher de sopa (15g)', pesoUnidadeG: 15 },
        { id: 9, nome: 'Banana prata', categoria: 'Frutas', kcal100g: 98, prot100g: 1.3, carb100g: 26.0, gord100g: 0.1, nomeUnidade: 'unidade média (70g)', pesoUnidadeG: 70 },
        { id: 10, nome: 'Maçã fuji com casca', categoria: 'Frutas', kcal100g: 56, prot100g: 0.3, carb100g: 15.2, gord100g: 0.0, nomeUnidade: 'unidade média (130g)', pesoUnidadeG: 130 },
        { id: 11, nome: 'Pão de forma integral', categoria: 'Panificados', kcal100g: 253, prot100g: 9.4, carb100g: 49.9, gord100g: 3.7, nomeUnidade: 'fatia (25g)', pesoUnidadeG: 25 },
        { id: 12, nome: 'Leite desnatado', categoria: 'Laticínios', kcal100g: 35, prot100g: 3.4, carb100g: 4.9, gord100g: 0.2, nomeUnidade: 'copo (200g)', pesoUnidadeG: 200 },
        { id: 13, nome: 'Iogurte natural integral', categoria: 'Laticínios', kcal100g: 51, prot100g: 4.1, carb100g: 1.9, gord100g: 3.0, nomeUnidade: 'pote (170g)', pesoUnidadeG: 170 },
        { id: 14, nome: 'Azeite de oliva extra virgem', categoria: 'Óleos e Gorduras', kcal100g: 884, prot100g: 0.0, carb100g: 0.0, gord100g: 100.0, nomeUnidade: 'colher de sopa (13g)', pesoUnidadeG: 13 },
        { id: 15, nome: 'Batata-doce cozida', categoria: 'Tubérculos', kcal100g: 77, prot100g: 0.6, carb100g: 18.4, gord100g: 0.1, nomeUnidade: 'porção média (100g)', pesoUnidadeG: 100 },
        { id: 16, nome: 'Whey Protein concentrado', categoria: 'Suplementos', kcal100g: 400, prot100g: 80.0, carb100g: 8.0, gord100g: 5.5, nomeUnidade: 'scoop (30g)', pesoUnidadeG: 30 },
        { id: 17, nome: 'Pasta de amendoim integral', categoria: 'Oleaginosas', kcal100g: 588, prot100g: 25.0, carb100g: 20.0, gord100g: 50.0, nomeUnidade: 'colher de sopa (15g)', pesoUnidadeG: 15 },
        { id: 18, nome: 'Brócolis cozido', categoria: 'Hortaliças', kcal100g: 25, prot100g: 2.1, carb100g: 4.4, gord100g: 0.5, nomeUnidade: 'xícara (80g)', pesoUnidadeG: 80 },
        { id: 19, nome: 'Queijo minas frescal', categoria: 'Laticínios', kcal100g: 264, prot100g: 17.4, carb100g: 3.2, gord100g: 20.2, nomeUnidade: 'fatia média (30g)', pesoUnidadeG: 30 },
        { id: 20, nome: 'Tapioca (goma hidratada)', categoria: 'Cereais', kcal100g: 240, prot100g: 0.0, carb100g: 60.0, gord100g: 0.0, nomeUnidade: 'colher de sopa (20g)', pesoUnidadeG: 20 },
    ];

    const SUGESTOES_REFEICAO = [
        'Refeição 1 — Café da Manhã (07:30)',
        'Refeição 2 — Lanche da Manhã (10:00)',
        'Refeição 3 — Almoço (12:30)',
        'Refeição 4 — Lanche da Tarde (16:00)',
        'Refeição 5 — Jantar (19:30)',
        'Refeição 6 — Ceia (22:00)',
    ];

    // Função isolada para futura troca por fetch('/api/alimentos?q=' + encodeURIComponent(termo))
    const buscarAlimentos = (termo) => {
        const normalizado = (termo || '').trim().toLowerCase();
        if (!normalizado) return BASE_ALIMENTOS_TACO.slice(0, 8);
        return BASE_ALIMENTOS_TACO.filter(
            (a) =>
                a.nome.toLowerCase().includes(normalizado) ||
                a.categoria.toLowerCase().includes(normalizado)
        );
    };

    const btnTogglePlano = document.getElementById('btn-toggle-plano');
    const construtorPlano = document.getElementById('construtor-plano-alimentar');
    const listaRefeicoesEl = document.getElementById('lista-refeicoes');
    const btnAdicionarRefeicao = document.getElementById('btn-adicionar-refeicao');
    const campoPlanoHidden = document.getElementById('planoAlimentar');
    const formConsulta = modalConsulta.querySelector('form');

    const refeicoes = [];
    let proximoIdRefeicao = 1;

    const calcularMacrosItem = (alimento, pesoGramas) => {
        const fator = pesoGramas / 100;
        return {
            kcal: Math.round(alimento.kcal100g * fator),
            prot: Number((alimento.prot100g * fator).toFixed(1)),
            carb: Number((alimento.carb100g * fator).toFixed(1)),
            gord: Number((alimento.gord100g * fator).toFixed(1)),
        };
    };

    const atualizarBarra = (elTexto, elBarra, prescrito, meta, unidade) => {
        if (!elTexto || !elBarra) return;
        const prescritoFmt = Math.round(prescrito);
        if (meta > 0) {
            elTexto.textContent = `${prescritoFmt} / ${meta} ${unidade}`;
            const pct = Math.min(100, Math.round((prescrito / meta) * 100));
            elBarra.style.width = `${pct}%`;
            elBarra.classList.toggle('is-over', prescrito > meta * 1.05);
        } else {
            elTexto.textContent = `${prescritoFmt} / — ${unidade}`;
            elBarra.style.width = '0%';
            elBarra.classList.remove('is-over');
        }
    };

    const serializarPlanoAlimentar = () => {
        if (!campoPlanoHidden) return;
        const refeicoesComItens = refeicoes.filter((r) => r.itens.length > 0);
        if (refeicoesComItens.length === 0) {
            campoPlanoHidden.value = '';
            return;
        }

        let totalKcal = 0;
        let totalProt = 0;
        let totalCarb = 0;
        let totalGord = 0;

        const blocos = refeicoesComItens.map((ref, idx) => {
            const titulo = ref.titulo.trim() || `Refeição ${idx + 1}`;
            let subKcal = 0;
            let subProt = 0;
            let subCarb = 0;
            let subGord = 0;

            const linhas = ref.itens.map((item) => {
                subKcal += item.kcal;
                subProt += item.prot;
                subCarb += item.carb;
                subGord += item.gord;
                const qtdTexto =
                    item.modo === 'unidade'
                        ? `${item.quantidade} × ${item.nomeUnidade} (${item.pesoGramas}g)`
                        : `${item.pesoGramas}g`;
                return `  • ${item.nome} — ${qtdTexto} (${item.kcal} kcal | P: ${item.prot}g | C: ${item.carb}g | G: ${item.gord}g)`;
            });

            totalKcal += subKcal;
            totalProt += subProt;
            totalCarb += subCarb;
            totalGord += subGord;

            return [
                `${titulo}`,
                ...linhas,
                `  Subtotal: ${Math.round(subKcal)} kcal | P: ${subProt.toFixed(1)}g | C: ${subCarb.toFixed(1)}g | G: ${subGord.toFixed(1)}g`,
            ].join('\n');
        });

        blocos.push(
            `TOTAL DIÁRIO PRESCRITO: ${Math.round(totalKcal)} kcal | Proteínas: ${totalProt.toFixed(1)}g | Carboidratos: ${totalCarb.toFixed(1)}g | Gorduras: ${totalGord.toFixed(1)}g`
        );

        campoPlanoHidden.value = blocos.join('\n\n');
    };

    function atualizarResumoPlano() {
        let totalKcal = 0;
        let totalProt = 0;
        let totalCarb = 0;
        let totalGord = 0;

        refeicoes.forEach((r) => {
            r.itens.forEach((item) => {
                totalKcal += item.kcal;
                totalProt += item.prot;
                totalCarb += item.carb;
                totalGord += item.gord;
            });
        });

        const metaGet = parseFloat(outGet?.value) || 0;
        const metaProt = parseFloat(outProt?.value) || 0;
        const metaCarb = parseFloat(outCarbo?.value) || 0;
        const metaGord = parseFloat(outGord?.value) || 0;

        atualizarBarra(
            document.getElementById('resumo-kcal'),
            document.getElementById('barra-kcal'),
            totalKcal,
            metaGet,
            'kcal'
        );
        atualizarBarra(
            document.getElementById('resumo-prot'),
            document.getElementById('barra-prot'),
            totalProt,
            metaProt,
            'g'
        );
        atualizarBarra(
            document.getElementById('resumo-carb'),
            document.getElementById('barra-carb'),
            totalCarb,
            metaCarb,
            'g'
        );
        atualizarBarra(
            document.getElementById('resumo-gord'),
            document.getElementById('barra-gord'),
            totalGord,
            metaGord,
            'g'
        );

        serializarPlanoAlimentar();
    }

    const renderizarRefeicoes = () => {
        if (!listaRefeicoesEl) return;
        listaRefeicoesEl.innerHTML = '';

        refeicoes.forEach((ref, index) => {
            const card = document.createElement('div');
            card.className = 'refeicao-card';

            let alimentoSelecionado = null;

            const placeholder =
                SUGESTOES_REFEICAO[index] || `Refeição ${index + 1} — Horário`;

            card.innerHTML = `
                <div class="refeicao-header">
                    <input type="text" class="refeicao-titulo" value="${ref.titulo.replace(/"/g, '&quot;')}" placeholder="${placeholder}" aria-label="Nome e horário da refeição">
                    <button type="button" class="btn btn-icon-danger btn-remover-refeicao" title="Remover refeição" aria-label="Remover refeição">×</button>
                </div>

                <div class="alimento-adder">
                    <div class="autocomplete-box">
                        <label>Alimento (TACO):</label>
                        <input type="text" class="busca-alimento" placeholder="Digite para buscar (ex: frango, arroz, ovo)..." autocomplete="off">
                        <ul class="autocomplete-list" hidden></ul>
                    </div>

                    <div>
                        <label>Modo:</label>
                        <select class="modo-medida">
                            <option value="peso">Peso (g)</option>
                            <option value="unidade">Quantidade (unid.)</option>
                        </select>
                    </div>

                    <div>
                        <label class="label-qtd">Gramas (g):</label>
                        <input type="number" class="valor-qtd" min="0.1" step="any" value="100">
                    </div>

                    <button type="button" class="btn btn-primary btn-auto btn-add-alimento">+ Adicionar</button>
                </div>

                <div class="alimento-preview">Selecione um alimento para visualizar os nutrientes da porção.</div>

                <div class="table-wrapper">
                    <table class="refeicao-tabela">
                        <thead>
                            <tr>
                                <th>Alimento</th>
                                <th>Porção</th>
                                <th>Kcal</th>
                                <th>P (g)</th>
                                <th>C (g)</th>
                                <th>G (g)</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody></tbody>
                    </table>
                </div>

                <div class="refeicao-subtotal"></div>
            `;

            const inputTitulo = card.querySelector('.refeicao-titulo');
            const btnRemoverRef = card.querySelector('.btn-remover-refeicao');
            const inputBusca = card.querySelector('.busca-alimento');
            const listaAuto = card.querySelector('.autocomplete-list');
            const selectModo = card.querySelector('.modo-medida');
            const labelQtd = card.querySelector('.label-qtd');
            const inputQtd = card.querySelector('.valor-qtd');
            const btnAdd = card.querySelector('.btn-add-alimento');
            const previewEl = card.querySelector('.alimento-preview');
            const tbody = card.querySelector('tbody');
            const subtotalEl = card.querySelector('.refeicao-subtotal');

            inputTitulo.addEventListener('input', () => {
                ref.titulo = inputTitulo.value;
                serializarPlanoAlimentar();
            });

            btnRemoverRef.addEventListener('click', () => {
                const idx = refeicoes.findIndex((r) => r.id === ref.id);
                if (idx !== -1) {
                    refeicoes.splice(idx, 1);
                    renderizarRefeicoes();
                    atualizarResumoPlano();
                }
            });

            const calcularPesoAtual = () => {
                const valor = parseFloat(inputQtd.value);
                if (!(valor > 0) || !alimentoSelecionado) return 0;
                if (selectModo.value === 'unidade') {
                    const pesoUnid = alimentoSelecionado.pesoUnidadeG || 100;
                    return Math.round(valor * pesoUnid);
                }
                return Math.round(valor);
            };

            const atualizarPreview = () => {
                if (!alimentoSelecionado) {
                    previewEl.textContent = 'Selecione um alimento para visualizar os nutrientes da porção.';
                    return;
                }
                const pesoG = calcularPesoAtual();
                if (!(pesoG > 0)) {
                    previewEl.textContent = 'Informe uma quantidade válida.';
                    return;
                }
                const macros = calcularMacrosItem(alimentoSelecionado, pesoG);
                const infoUnid =
                    selectModo.value === 'unidade'
                        ? ` (${inputQtd.value} × ${alimentoSelecionado.nomeUnidade || '100g'} = ${pesoG} g)`
                        : ` (${pesoG} g)`;
                previewEl.innerHTML = `
                    <span><strong>${alimentoSelecionado.nome}</strong>${infoUnid}</span>
                    <span><strong>${macros.kcal} kcal</strong> · P: <strong>${macros.prot}g</strong> · C: <strong>${macros.carb}g</strong> · G: <strong>${macros.gord}g</strong></span>
                `;
            };

            const mostrarSugestoes = (termo) => {
                const resultados = buscarAlimentos(termo);
                listaAuto.innerHTML = '';
                if (resultados.length === 0) {
                    listaAuto.hidden = true;
                    return;
                }
                resultados.forEach((alimento) => {
                    const li = document.createElement('li');
                    li.className = 'autocomplete-item';
                    li.innerHTML = `
                        <strong>${alimento.nome}</strong>
                        <small>100g: ${alimento.kcal100g} kcal · P ${alimento.prot100g}g · C ${alimento.carb100g}g · G ${alimento.gord100g}g</small>
                    `;
                    li.addEventListener('mousedown', (e) => {
                        e.preventDefault();
                        alimentoSelecionado = alimento;
                        inputBusca.value = alimento.nome;
                        listaAuto.hidden = true;
                        atualizarPreview();
                    });
                    listaAuto.appendChild(li);
                });
                listaAuto.hidden = false;
            };

            inputBusca.addEventListener('focus', () => mostrarSugestoes(inputBusca.value));
            inputBusca.addEventListener('input', () => {
                alimentoSelecionado = null;
                mostrarSugestoes(inputBusca.value);
                atualizarPreview();
            });
            inputBusca.addEventListener('blur', () => {
                setTimeout(() => {
                    listaAuto.hidden = true;
                }, 150);
            });

            selectModo.addEventListener('change', () => {
                if (selectModo.value === 'unidade') {
                    labelQtd.textContent = 'Quantidade:';
                    inputQtd.value = '1';
                } else {
                    labelQtd.textContent = 'Gramas (g):';
                    inputQtd.value = '100';
                }
                atualizarPreview();
            });

            inputQtd.addEventListener('input', atualizarPreview);

            const renderizarItens = () => {
                tbody.innerHTML = '';
                let subKcal = 0;
                let subProt = 0;
                let subCarb = 0;
                let subGord = 0;

                if (ref.itens.length === 0) {
                    tbody.innerHTML = '<tr><td colspan="7" class="text-center">Nenhum alimento adicionado nesta refeição.</td></tr>';
                } else {
                    ref.itens.forEach((item, itemIdx) => {
                        subKcal += item.kcal;
                        subProt += item.prot;
                        subCarb += item.carb;
                        subGord += item.gord;

                        const porcao =
                            item.modo === 'unidade'
                                ? `${item.quantidade} unid. (${item.pesoGramas}g)`
                                : `${item.pesoGramas}g`;

                        const tr = document.createElement('tr');
                        tr.innerHTML = `
                            <td>${item.nome}</td>
                            <td>${porcao}</td>
                            <td>${item.kcal}</td>
                            <td>${item.prot}</td>
                            <td>${item.carb}</td>
                            <td>${item.gord}</td>
                            <td><button type="button" class="btn btn-icon-danger btn-remover-item" aria-label="Remover alimento">×</button></td>
                        `;
                        tr.querySelector('.btn-remover-item').addEventListener('click', () => {
                            ref.itens.splice(itemIdx, 1);
                            renderizarItens();
                            atualizarResumoPlano();
                        });
                        tbody.appendChild(tr);
                    });
                }

                subtotalEl.innerHTML = `
                    <span>Subtotal: <strong>${Math.round(subKcal)} kcal</strong></span>
                    <span>P: <strong>${subProt.toFixed(1)} g</strong></span>
                    <span>C: <strong>${subCarb.toFixed(1)} g</strong></span>
                    <span>G: <strong>${subGord.toFixed(1)} g</strong></span>
                `;
            };

            btnAdd.addEventListener('click', () => {
                if (!alimentoSelecionado) {
                    inputBusca.focus();
                    return;
                }
                const pesoGramas = calcularPesoAtual();
                if (!(pesoGramas > 0)) {
                    inputQtd.focus();
                    return;
                }
                const macros = calcularMacrosItem(alimentoSelecionado, pesoGramas);
                ref.itens.push({
                    nome: alimentoSelecionado.nome,
                    modo: selectModo.value,
                    quantidade: parseFloat(inputQtd.value),
                    nomeUnidade: alimentoSelecionado.nomeUnidade || 'porção (100g)',
                    pesoGramas,
                    ...macros,
                });

                alimentoSelecionado = null;
                inputBusca.value = '';
                inputQtd.value = selectModo.value === 'unidade' ? '1' : '100';
                atualizarPreview();
                renderizarItens();
                atualizarResumoPlano();
            });

            renderizarItens();
            listaRefeicoesEl.appendChild(card);
        });
    };

    const adicionarNovaRefeicao = () => {
        const idx = refeicoes.length;
        refeicoes.push({
            id: proximoIdRefeicao++,
            titulo: SUGESTOES_REFEICAO[idx] || `Refeição ${idx + 1}`,
            itens: [],
        });
        renderizarRefeicoes();
        atualizarResumoPlano();
    };

    if (btnTogglePlano && construtorPlano) {
        btnTogglePlano.addEventListener('click', () => {
            const abrindo = construtorPlano.hidden;
            construtorPlano.hidden = !abrindo;
            btnTogglePlano.textContent = abrindo
                ? 'Recolher Plano Alimentar'
                : '+ Novo Plano Alimentar';
            if (abrindo && refeicoes.length === 0) {
                adicionarNovaRefeicao();
            }
            atualizarResumoPlano();
        });
    }

    btnAdicionarRefeicao?.addEventListener('click', adicionarNovaRefeicao);

    formConsulta?.addEventListener('submit', () => {
        serializarPlanoAlimentar();
    });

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
