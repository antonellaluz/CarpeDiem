(function () {
    "use strict";

    if (window.__cdDetalheCarregado) return;
    window.__cdDetalheCarregado = true;

    const FONTE = "'Poppins', system-ui, -apple-system, 'Segoe UI', sans-serif";

    const CSS = `
    .cd-det-fundo{position:fixed;inset:0;z-index:99000;display:flex;align-items:center;justify-content:center;
      padding:20px;background:rgba(52,48,68,.45);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);
      opacity:0;transition:opacity .18s ease}
    .cd-det-fundo.cd-visivel{opacity:1}
    .cd-det{width:100%;max-width:420px;max-height:calc(100vh - 40px);overflow:auto;box-sizing:border-box;
      background:#fff;border-radius:22px;color:#343044;font-family:${FONTE};
      box-shadow:0 20px 60px rgba(81,67,111,.28);transform:translateY(12px) scale(.97);transition:transform .2s ease}
    .cd-det-fundo.cd-visivel .cd-det{transform:none}
    .cd-det-topo{display:flex;gap:12px;align-items:flex-start;padding:22px 22px 6px}
    .cd-det-barra{flex:none;width:6px;align-self:stretch;min-height:44px;border-radius:6px;background:var(--cd-cor,#c795b5)}
    .cd-det-titulo{margin:0;font-size:18px;font-weight:700;line-height:1.3;color:#343044;word-break:break-word}
    .cd-det-fechar{margin-left:auto;flex:none;width:32px;height:32px;border:none;border-radius:50%;background:#f5f2fc;
      color:#8170a7;font-size:18px;line-height:1;cursor:pointer}
    .cd-det-fechar:focus-visible,.cd-det-btn:focus-visible{outline:3px solid rgba(199,149,181,.55);outline-offset:2px}
    .cd-det-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
    .cd-det-chip{font-size:11px;font-weight:600;padding:3px 10px;border-radius:999px;background:#f5f2fc;color:#8170a7}
    .cd-det-chip.ok{background:#e4f7ec;color:#2f7a4d}
    .cd-det-chip.aviso{background:#fff4dc;color:#8a6a1f}
    .cd-det-corpo{padding:10px 22px 4px}
    .cd-det-linha{display:flex;gap:12px;padding:9px 0;border-bottom:1px solid #f1edf7;font-size:13.5px;line-height:1.45}
    .cd-det-linha:last-child{border-bottom:none}
    .cd-det-rot{flex:none;width:92px;color:#918da0;font-size:12px;font-weight:600;padding-top:1px}
    .cd-det-val{flex:1;color:#343044;font-weight:500;word-break:break-word}
    .cd-det-nota{margin:6px 22px 0;padding:10px 12px;border-radius:12px;background:#f8f6fd;color:#6b6780;
      font-size:12.5px;line-height:1.5}
    .cd-det-acoes{display:flex;flex-wrap:wrap;gap:8px;padding:16px 22px 22px}
    .cd-det-btn{flex:1 1 120px;border:none;border-radius:14px;padding:11px 14px;font:600 13.5px ${FONTE};cursor:pointer;
      transition:transform .1s ease,filter .15s ease}
    .cd-det-btn:hover{filter:brightness(1.05)}
    .cd-det-btn:active{transform:scale(.97)}
    .cd-det-btn:disabled{opacity:.6;cursor:wait}
    .cd-det-primario{background:#c795b5;color:#fff}
    .cd-det-secundario{background:#f5f2fc;color:#8170a7}
    .cd-det-perigo{background:#fde8e8;color:#c0392b}
    .cd-det-nav{display:flex;justify-content:space-between;gap:8px;padding:4px 22px 0}
    .cd-det-nav button{border:none;background:#f5f2fc;color:#8170a7;border-radius:999px;padding:5px 12px;
      font:600 12px ${FONTE};cursor:pointer}
    .cd-det-nav button:hover{filter:brightness(.97)}
    .cd-det-nav button:focus-visible{outline:3px solid rgba(199,149,181,.55);outline-offset:2px}
    .cd-sel{width:100%;box-sizing:border-box;margin:4px 0 12px;padding:10px 12px;border:1.5px solid #e6e0f2;
      border-radius:12px;font:500 13.5px ${FONTE};color:#343044;background:#fff}
    .cd-sel:focus{outline:none;border-color:#c795b5}
    .cd-rot-sel{font-size:12px;font-weight:600;color:#918da0}
    @media (prefers-reduced-motion: reduce){.cd-det-fundo,.cd-det{transition:none}}
    `;

    const ROTULOS_CATEGORIA = {
        ESTUDO: "Estudo",
        QUESTOES: "Questões",
        ESCOLA: "Aula",
        TRABALHO: "Trabalho",
        COMPROMISSO: "Compromisso",
        EXERCICIO: "Exercício",
        DESCANSO: "Descanso",
        SONO: "Sono"
    };

    const NOMES_PERIODO = {
        manha: "manhã",
        tarde: "tarde",
        noite: "noite",
        integral: "integral",
        misto: "misto (tarde e noite)"
    };

    const CORES_NOMEADAS = {
        blue: "#60a5fa", purple: "#a78bfa", orange: "#fb923c", green: "#4ade80", red: "#f87171"
    };

    const CORES_BLOCO = {
        aula: "#d99b68", almoco: "#e0b252", descanso: "#b98ac4", lazer: "#78ae8d", sono: "#8294c8"
    };

    function corDe(cor) {
        if (typeof cor === "string" && cor.startsWith("#")) return cor;
        return CORES_NOMEADAS[cor] || "#8170b8";
    }

    function el(tag, classe, texto) {
        const n = document.createElement(tag);
        if (classe) n.className = classe;
        if (texto !== undefined) n.textContent = texto;
        return n;
    }

    function injetarEstilos() {
        if (document.getElementById("cd-det-estilos")) return;

        const estilo = document.createElement("style");
        estilo.id = "cd-det-estilos";
        estilo.textContent = CSS;
        document.head.appendChild(estilo);
    }

    function minutosTexto(min) {
        return min < 60 ? `${min} min` : formatarHoras(min / 60);
    }

    function maiuscula(texto) {
        return texto.charAt(0).toUpperCase() + texto.slice(1);
    }

    function dataLonga(iso) {
        return maiuscula(
            parseDataISO(iso).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })
        );
    }

    // Estrutura do modal

    const pilha = [];  

    function abrirModal(cfg) {
        injetarEstilos();

        const focoAnterior = document.activeElement;
        const fundo = el("div", "cd-det-fundo");
        const caixa = el("div", "cd-det");
        const idTitulo = "cd-det-titulo-" + Date.now() + "-" + pilha.length;

        caixa.setAttribute("role", "dialog");
        caixa.setAttribute("aria-modal", "true");
        caixa.setAttribute("aria-labelledby", idTitulo);

        let botoes = [];
        let fecharBtn = null;
        let fechado = false;

        const api = { fechar, atualizar: preencher };

        function travar(travado) {
            botoes.forEach(b => { b.disabled = travado; });
        }

        function fechar() {
            if (fechado) return;
            fechado = true;

            const i = pilha.indexOf(api);
            if (i >= 0) pilha.splice(i, 1);

            document.removeEventListener("keydown", aoTecla, true);
            fundo.classList.remove("cd-visivel");
            setTimeout(() => fundo.remove(), 180);

            try { if (focoAnterior && focoAnterior.focus) focoAnterior.focus(); } catch (e) { /* ok */ }
        }

        function preencher(c) {
            caixa.textContent = "";
            botoes = [];
            caixa.style.setProperty("--cd-cor", c.cor || "#c795b5");

            // Topo
            const topo = el("div", "cd-det-topo");
            const texto = el("div");
            const titulo = el("h3", "cd-det-titulo", c.titulo);
            titulo.id = idTitulo;
            texto.appendChild(titulo);

            if (c.chips && c.chips.length) {
                const chips = el("div", "cd-det-chips");
                c.chips.forEach(ch => chips.appendChild(el("span", "cd-det-chip " + (ch.tipo || ""), ch.texto)));
                texto.appendChild(chips);
            }

            const botaoFechar = el("button", "cd-det-fechar", "×");
            botaoFechar.type = "button";
            botaoFechar.setAttribute("aria-label", "Fechar");
            botaoFechar.addEventListener("click", fechar);

            topo.append(el("div", "cd-det-barra"), texto, botaoFechar);
            caixa.appendChild(topo);

            // Navegação (ex.: dia anterior / próximo)
            if (c.nav) {
                const nav = el("div", "cd-det-nav");

                [c.nav.anterior, c.nav.proximo].forEach(item => {
                    if (!item) return;
                    const b = el("button", "", item.rotulo);
                    b.type = "button";
                    b.addEventListener("click", item.aoClicar);
                    nav.appendChild(b);
                });

                if (!c.nav.anterior) nav.style.justifyContent = "flex-end";
                caixa.appendChild(nav);
            }

            // Corpo
            const corpo = el("div", "cd-det-corpo");

            (c.linhas || []).forEach(([rotulo, valor]) => {
                if (!valor) return;
                const linha = el("div", "cd-det-linha");
                linha.append(el("span", "cd-det-rot", rotulo), el("span", "cd-det-val", valor));
                corpo.appendChild(linha);
            });

            if (c.corpoNode) corpo.appendChild(c.corpoNode);

            caixa.appendChild(corpo);

            if (c.nota) caixa.appendChild(el("p", "cd-det-nota", c.nota));

            // Ações
            const acoes = el("div", "cd-det-acoes");

            (c.botoes || []).forEach(b => {
                const botao = el("button", "cd-det-btn cd-det-" + (b.estilo || "secundario"), b.rotulo);
                botao.type = "button";
                botao.addEventListener("click", async () => {
                    travar(true);

                    try {
                        await b.aoClicar({ fechar });
                    } catch (erro) {
                        console.error(erro);
                    } finally {
                        if (!fechado) travar(false);
                    }
                });

                botoes.push(botao);
                acoes.appendChild(botao);
            });

            fecharBtn = el("button", "cd-det-btn cd-det-secundario", c.rotuloFechar || "Fechar");
            fecharBtn.type = "button";
            fecharBtn.addEventListener("click", c.aoFechar ? () => c.aoFechar({ fechar }) : fechar);
            acoes.appendChild(fecharBtn);

            caixa.appendChild(acoes);
        }

        function aoTecla(e) {
            // Se um aviso/confirmação do ui.js está aberto, ele cuida do Esc
            if (document.querySelector(".cd-fundo")) return;

            // Só o modal de cima reage
            if (pilha[pilha.length - 1] !== api) return;

            if (e.key === "Escape") {
                e.preventDefault();
                fechar();
            }
        }

        preencher(cfg);

        fundo.appendChild(caixa);

        fundo.addEventListener("mousedown", e => {
            if (e.target === fundo && pilha[pilha.length - 1] === api) fechar();
        });

        pilha.push(api);
        document.addEventListener("keydown", aoTecla, true);
        document.body.appendChild(fundo);

        requestAnimationFrame(() => {
            fundo.classList.add("cd-visivel");
            (botoes[0] || fecharBtn).focus();
        });

        return api;
    }

    // ---------------------------------------------------------
    // Tarefa
    // ---------------------------------------------------------
    function abrirDetalheTarefa(evento, opc = {}) {
        if (!evento) return null;

        let api = null;

        const podeEditarAssunto = () =>
            ehEstudo(evento) && !evento.fixed && typeof areasMaterias !== "undefined" &&
            typeof salvarEventosSalvos === "function";

        function cfgTarefa() {
            const categoria = categoriaDe(evento);
            const estudo = ehEstudo(evento);

            const ini = horarioEmMinutos(evento.startTime);
            const fim = horarioEmMinutos(evento.endTime);
            const duracao = ini !== null && fim !== null && fim > ini ? fim - ini : 0;

            // Quando
            let quando;

            if (evento.date) {
                quando = dataLonga(evento.date);
            } else {
                const nomes = ["domingos", "segundas", "terças", "quartas", "quintas", "sextas", "sábados"];
                quando = `Toda semana, às ${nomes[evento.day] || "—"}`;
            }

            // Duração e pausas
            let duracaoTexto = duracao ? minutosTexto(duracao) : "";
            let pausaTexto = "";

            if (estudo && duracao) {
                const pausas = pausasDoBloco(ini, fim);

                if (pausas.length) {
                    const liquido = duracaoLiquidaMin(evento.startTime, evento.endTime);
                    duracaoTexto += ` (${minutosTexto(liquido)} de estudo líquido)`;
                    pausaTexto = pausas
                        .map(([x, y]) => `${minutosEmHorario(x)}–${minutosEmHorario(y)}`)
                        .join(" · ") + " (10 min, não aumentam as horas)";
                }
            }

            // Remanejamento
            const chips = [{ texto: ROTULOS_CATEGORIA[categoria] || categoria }];

            if (evento.completed) chips.push({ texto: "Concluída", tipo: "ok" });
            if (evento.fixed) chips.push({ texto: "Fixa" });
            if (evento.remanejada) chips.push({ texto: "Remanejada", tipo: "aviso" });

            let remanejoTexto = "";

            if (evento.remanejada && evento.remanejadaDe) {
                remanejoTexto = `Veio de ${dataCurtaBR(evento.remanejadaDe)}`;

                if (evento.duracaoOriginalMin && evento.duracaoOriginalMin !== duracao) {
                    remanejoTexto += `, com duração original de ${evento.duracaoOriginalMin} min`;
                }
            }

            const botoes = [
                {
                    rotulo: evento.completed ? "Reabrir" : "Concluir",
                    estilo: "primario",
                    aoClicar: async ({ fechar }) => {
                        const resultado = await alternarConclusaoInteligente(evento.id);

                        fechar();

                        if (typeof opc.aoAlterar === "function") opc.aoAlterar("concluir", resultado);
                    }
                }
            ];

            if (podeEditarAssunto()) {
                botoes.push({
                    rotulo: evento.subject ? "Editar assunto" : "Definir assunto",
                    estilo: "secundario",
                    aoClicar: async () => { api.atualizar(cfgEdicao()); }
                });
            }

            if (typeof opc.remanejar === "function" && !evento.fixed && evento.date) {
                botoes.push({
                    rotulo: "Remanejar",
                    estilo: "secundario",
                    aoClicar: async ({ fechar }) => {
                        const ok = await confirmar(
                            `Mover "${evento.title}" para o próximo horário livre dentro dos limites?`,
                            { titulo: "Remanejar tarefa", confirmar: "Mover" }
                        );

                        if (!ok) return;

                        fechar();
                        await opc.remanejar(evento.id);
                    }
                });
            }

            botoes.push({
                rotulo: "Excluir",
                estilo: "perigo",
                aoClicar: async ({ fechar }) => {
                    const ok = await confirmar(`Deseja excluir "${evento.title}"?`, {
                        titulo: "Excluir tarefa",
                        confirmar: "Excluir",
                        cancelar: "Manter",
                        perigo: true
                    });

                    if (!ok) return;

                    const apagou = await excluirEventoNoSupabase(evento.id);

                    if (!apagou) {
                        await avisar(
                            "Não foi possível excluir agora. " + (ultimoErroSupabase || "Tente de novo em instantes."),
                            { tipo: "erro" }
                        );
                        return;
                    }

                    events = events.filter(item => item.id !== evento.id);

                    fechar();

                    if (typeof opc.aoAlterar === "function") opc.aoAlterar("excluir", true);
                }
            });

            let nota = "";

            if (estudo && !evento.subject && podeEditarAssunto()) {
                nota = "Esta tarefa ainda não tem matéria e assunto. Toque em “Definir assunto” para saber o que estudar.";
            }

            return {
                cor: corDe(evento.color),
                titulo: evento.title || "Tarefa",
                chips,
                linhas: [
                    ["Quando", quando],
                    ["Horário", evento.startTime && evento.endTime ? `${evento.startTime} às ${evento.endTime}` : ""],
                    ["Duração", duracaoTexto],
                    ["Matéria", evento.subject],
                    ["Assunto", evento.topic],
                    ["Pausa", pausaTexto],
                    ["Remanejamento", remanejoTexto]
                ],
                nota,
                botoes
            };
        }

        // Tela de edição de matéria e assunto (dentro do mesmo modal)
        function cfgEdicao() {
            const selMateria = el("select", "cd-sel");
            const selAssunto = el("select", "cd-sel");

            selMateria.setAttribute("aria-label", "Matéria");
            selAssunto.setAttribute("aria-label", "Assunto");

            const opcao = (valor, texto, desabilitada) => {
                const o = el("option", "", texto);
                o.value = valor;
                if (desabilitada) { o.disabled = true; }
                return o;
            };

            selMateria.appendChild(opcao("", "Selecione a matéria", true));

            Object.keys(areasMaterias).forEach(area => {
                const grupo = document.createElement("optgroup");
                grupo.label = area;
                Object.keys(areasMaterias[area]).forEach(m => grupo.appendChild(opcao(m, m)));
                selMateria.appendChild(grupo);
            });

            const existeMateria = Object.prototype.hasOwnProperty.call(materiasAssuntos, evento.subject || "");

            if (evento.subject && !existeMateria) {
                selMateria.appendChild(opcao(evento.subject, evento.subject));
            }

            selMateria.value = evento.subject || "";

            function preencherAssuntos(materia, atual) {
                selAssunto.textContent = "";
                selAssunto.appendChild(opcao("", "Selecione o assunto", true));

                const lista = (materiasAssuntos[materia] || []).slice();

                // Mantém o assunto atual mesmo que não esteja na lista (ex.: vindo do cronograma pronto)
                if (atual && !lista.includes(atual)) lista.unshift(atual);

                lista.forEach(a => selAssunto.appendChild(opcao(a, a)));
                selAssunto.value = atual || "";
            }

            preencherAssuntos(evento.subject, evento.topic);

            selMateria.addEventListener("change", () => preencherAssuntos(selMateria.value, ""));

            const corpo = el("div");
            corpo.append(el("label", "cd-rot-sel", "Matéria"), selMateria, el("label", "cd-rot-sel", "Assunto"), selAssunto);

            return {
                cor: corDe(evento.color),
                titulo: "Matéria e assunto",
                chips: [{ texto: evento.title || "Tarefa" }],
                corpoNode: corpo,
                botoes: [
                    {
                        rotulo: "Salvar",
                        estilo: "primario",
                        aoClicar: async () => {
                            if (!selMateria.value || !selAssunto.value) {
                                await avisar("Escolha a matéria e o assunto.", { tipo: "aviso" });
                                return;
                            }

                            const antes = { subject: evento.subject, topic: evento.topic };

                            evento.subject = selMateria.value;
                            evento.topic = selAssunto.value;

                            const salvou = await salvarEventosSalvos(events);

                            if (!salvou) {
                                Object.assign(evento, antes);
                                await avisar(
                                    "Não foi possível salvar agora. " + (ultimoErroSupabase || "Tente de novo."),
                                    { tipo: "erro" }
                                );
                                return;
                            }

                            if (typeof opc.aoAlterar === "function") opc.aoAlterar("editar", true);

                            api.atualizar(cfgTarefa());
                        }
                    }
                ],
                rotuloFechar: "Voltar",
                aoFechar: () => api.atualizar(cfgTarefa())
            };
        }

        api = abrirModal(cfgTarefa());

        return api;
    }
    
    // Blocos de leitura: aula, almoço, descanso, lazer, sono

    function abrirDetalheBloco(bloco, dataISO) {
        if (!bloco) return null;

        const tipo = bloco.tipo || (bloco.category === "ESCOLA" ? "aula" : "lazer");
        const ini = horarioEmMinutos(bloco.startTime);
        const fim = horarioEmMinutos(bloco.endTime);
        const duracao = ini !== null && fim !== null && fim > ini ? fim - ini : 0;

        const periodo = (typeof periodoEscolar === "function" && periodoEscolar()) || "";

        const explicacoes = {
            aula: `Seu horário de aula (período ${NOMES_PERIODO[periodo] || "escolar"}). É fixo e não recebe tarefas.`,
            almoco: "Uma hora reservada para o almoço. Não recebe tarefas.",
            descanso: "Descanso depois da aula: começa 30 minutos depois que ela termina e dura 1 hora. Não recebe tarefas.",
            lazer: "Seu horário de lazer. Estudo e trabalho não entram aqui; exercício e descanso podem usar.",
            sono: `Suas horas de sono (${formatarHoras(horasDeSono())} por noite). Não recebe tarefas.`
        };

        return abrirModal({
            cor: CORES_BLOCO[tipo] || "#c795b5",
            titulo: bloco.title || "Horário reservado",
            chips: [{ texto: tipo === "aula" ? "Aula" : "Reservado" }],
            linhas: [
                ["Quando", dataISO ? dataLonga(dataISO) : ""],
                ["Horário", `${bloco.startTime} às ${bloco.endTime}`],
                ["Duração", duracao ? minutosTexto(duracao) : ""]
            ],
            nota: explicacoes[tipo] || "Horário reservado: não pode ser usado por tarefas.",
            botoes: []
        });
    }

    window.abrirDetalheTarefa = abrirDetalheTarefa;
    window.abrirDetalheBloco = abrirDetalheBloco;
})();
