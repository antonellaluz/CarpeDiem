 const BEMESTAR = {
    energiaJanelaDias: 14,       
    energiaMinRegistros: 4,       
    energiaMinIntervaloDias: 7,  
    sonoDiasSeguidos: 6,          
    tarefasDiasSeguidos: 3,      
    esgotadaSeguidos: 3,         
    painelDias: 7              
};

const CHAVE_BEMESTAR = "carpeDiem_bemestar";

function lerBemEstarLocal() {
    try {
        const lista = JSON.parse(localStorage.getItem(CHAVE_BEMESTAR));
        return Array.isArray(lista) ? lista : [];
    } catch (erro) {
        return [];
    }
}

// Retorna true se gravou na nuvem, false se deu erro (a cópia local sempre é feita)
async function salvarBemEstar(resposta) {
    const registro = { data: formatarDataISO(new Date()), ...resposta };

    const local = lerBemEstarLocal().filter(r => r.data !== registro.data);
    local.push(registro);

    try {
        localStorage.setItem(CHAVE_BEMESTAR, JSON.stringify(local.slice(-60)));
    } catch (erro) {
        // segue só com a nuvem
    }

    try {
        await garantirSessao();

        const { error } = await supabaseClient
            .from("bem_estar")
            .upsert(
                { user_id: obterUsuarioId(), ...registro },
                { onConflict: "user_id,data" }
            );

        if (error) {
            console.error("Erro ao salvar o formulário:", error);
            return false;
        }

        return true;
    } catch (erro) {
        console.error(erro);
        return false;
    }
}

async function carregarHistoricoBemEstar() {
    const hoje = formatarDataISO(new Date());
    const desde = formatarDataISO(addDias(new Date(), -30));
    const porData = new Map();

    const local = lerBemEstarLocal().filter(r => r.data >= desde);

    local.forEach(r => porData.set(r.data, r));

    try {
        await garantirSessao();

        const { data, error } = await supabaseClient
            .from("bem_estar")
            .select("data, energia, sono, apoio")
            .eq("user_id", obterUsuarioId())
            .gte("data", desde)
            .order("data", { ascending: true });

        if (!error && data) data.forEach(r => porData.set(r.data, r));
    } catch (erro) {
        // fica só com a cópia local
    }

    // A resposta de hoje deste aparelho é sempre a mais recente
    const respostaDeHoje = local.find(r => r.data === hoje);

    if (respostaDeHoje) porData.set(hoje, respostaDeHoje);

    return [...porData.values()].sort((x, y) => x.data.localeCompare(y.data));
}

function diferencaDias(a, b) {
    return Math.round((parseDataISO(b) - parseDataISO(a)) / 86400000);
}

// Quantos dias seguidos (terminando hoje ou ontem) estão na lista
function sequenciaAtual(datas) {
    const conjunto = new Set(datas);
    let dia = new Date();

    if (!conjunto.has(formatarDataISO(dia))) dia = addDias(dia, -1);

    let n = 0;

    while (conjunto.has(formatarDataISO(dia))) {
        n++;
        dia = addDias(dia, -1);
    }

    return n;
}

// Dias seguidos (até ontem) em que ficou estudo sem fazer
function diasComTarefasAcumuladas() {
    const hoje = formatarDataISO(new Date());
    const perdidos = new Set();

    events.forEach(e => {
        if (e.fixed || !ehEstudo(e)) return;

        if (e.date && e.date < hoje && !e.completed) perdidos.add(e.date);
        if (e.remanejada && e.remanejadaDe && !e.aliviada) perdidos.add(e.remanejadaDe);
    });

    let dia = addDias(new Date(), -1);
    let n = 0;

    while (perdidos.has(formatarDataISO(dia))) {
        n++;
        dia = addDias(dia, -1);
    }

    return n;
}

// Retorna { nivel: "ok" | "moderado" | "severo", gatilhos: [...] }
function analisarBemEstar(historico) {
    const gatilhos = [];

    // 1) Energia baixa/esgotada várias vezes em mais de uma semana
    const limite = formatarDataISO(addDias(new Date(), -(BEMESTAR.energiaJanelaDias - 1)));

    const baixas = historico
        .filter(r => r.data >= limite && ["baixa", "esgotada"].includes(r.energia))
        .map(r => r.data)
        .sort();

    if (
        baixas.length >= BEMESTAR.energiaMinRegistros &&
        diferencaDias(baixas[0], baixas[baixas.length - 1]) >= BEMESTAR.energiaMinIntervaloDias
    ) {
        gatilhos.push("energia");
    }

    // 2) Tarefas acumuladas por vários dias seguidos
    if (diasComTarefasAcumuladas() >= BEMESTAR.tarefasDiasSeguidos) {
        gatilhos.push("tarefas");
    }

    // 3) Mais de 5 dias seguidos com sono insuficiente
    const sonoRuim = historico.filter(r => r.sono === "insuficiente").map(r => r.data);

    if (sequenciaAtual(sonoRuim) >= BEMESTAR.sonoDiasSeguidos) {
        gatilhos.push("sono");
    }

    const esgotada = historico.filter(r => r.energia === "esgotada").map(r => r.data);

    const severo =
        gatilhos.length >= 2 ||
        sequenciaAtual(esgotada) >= BEMESTAR.esgotadaSeguidos;

    return {
        nivel: severo ? "severo" : gatilhos.length ? "moderado" : "ok",
        gatilhos
    };
}

// =========================================================
// TEXTOS
// =========================================================

const TEXTO_MODERADO =
    "Notamos sinais de cansaço nos últimos dias. Ativamos a semana leve por 7 dias: " +
    "limites menores de estudo por dia, aos sábados e na semana. " +
    "Você pode desligar quando quiser aqui no painel da semana ou em Perfil > Preferências. " +
    "Que tal reduzir algumas tarefas e priorizar o descanso? " +
    "Isto não é um diagnóstico, é só um cuidado com você.";

const TEXTO_APOIO =
    "Respiração guiada: use o botão no painel da semana, aqui embaixo (cerca de 1 minuto e meio). " +
    "\n\nSe quiser conversar com alguém, o CVV atende de graça, 24h, pelo telefone 188 " +
    "ou pelo chat em cvv.org.br. Você também pode buscar acompanhamento psicológico " +
    "na UBS ou no CAPS da sua cidade. Se sentir que está em risco agora, ligue 192 (SAMU).";

// Resumo do que foi feito para aliviar a semana (vai dentro do aviso)
function textoDoAlivio(alivio, salvou) {
    if (!alivio) return "";

    const linhas = [];

    if (alivio.movidas.length) {
        const n = alivio.movidas.length;

        linhas.push(`Para aliviar sua semana, adiamos ${n} tarefa${n === 1 ? "" : "s"} para dias com mais folga:`);

        alivio.movidas.slice(0, 4).forEach(m =>
            linhas.push(`• ${m.titulo}: ${dataCurtaBR(m.de)} → ${dataCurtaBR(m.para)}`)
        );

        if (n > 4) linhas.push(`• e mais ${n - 4}.`);

        if (!salvou) linhas.push("Não conseguimos salvar essa mudança na nuvem agora; confira no calendário.");
    }

    if (alivio.diasAcima.length) {
        linhas.push(
            "Em alguns dias não coube adiar tudo; se quiser, ajuste no calendário o que for menos importante."
        );
    }

    return linhas.join("\n");
}

// =========================================================
// RESUMO DA SEMANA E SUGESTÕES
// =========================================================

const ENERGIA_INFO = {
    elevada: { rotulo: "Elevada", icone: "fa-battery-full", tom: "tom-bom" },
    equilibrada: { rotulo: "Equilibrada", icone: "fa-battery-three-quarters", tom: "tom-ok" },
    baixa: { rotulo: "Baixa", icone: "fa-battery-quarter", tom: "tom-atencao" },
    esgotada: { rotulo: "Esgotada", icone: "fa-battery-empty", tom: "tom-alerta" }
};

const SONO_INFO = {
    repousante: { rotulo: "Repousante", icone: "fa-moon", tom: "tom-bom" },
    razoavel: { rotulo: "Razoável", icone: "fa-moon", tom: "tom-ok" },
    agitado: { rotulo: "Agitado", icone: "fa-cloud-moon", tom: "tom-atencao" },
    insuficiente: { rotulo: "Insuficiente", icone: "fa-bed", tom: "tom-alerta" }
};

const APOIO_INFO = {
    tarefas_pequenas: { rotulo: "Tarefas pequenas", icone: "fa-list-check", tom: "tom-ok" },
    pausas: { rotulo: "Pausas e descanso", icone: "fa-mug-hot", tom: "tom-atencao" },
    rotina_basica: { rotulo: "Rotina básica", icone: "fa-rotate", tom: "tom-ok" },
    nada: { rotulo: "Sem vontade de fazer nada", icone: "fa-couch", tom: "tom-atencao" }
};

const NIVEL_INFO = {
    ok: { rotulo: "Semana tranquila", icone: "fa-seedling" },
    moderado: { rotulo: "Atenção ao cansaço", icone: "fa-cloud-sun" },
    severo: { rotulo: "Hora de se cuidar", icone: "fa-heart" }
};

function pluralDias(n) {
    return `${n} dia${n === 1 ? "" : "s"}`;
}

// Últimos 7 dias (terminando hoje) com a resposta de cada um, se houver
function resumoSemanal(historico, hoje = new Date()) {
    const dias = [];

    for (let i = BEMESTAR.painelDias - 1; i >= 0; i--) {
        const data = formatarDataISO(addDias(hoje, -i));

        dias.push({ data, registro: historico.find(r => r.data === data) || null });
    }

    const registros = dias.map(d => d.registro).filter(Boolean);
    const conta = (campo, valores) => registros.filter(r => valores.includes(r[campo])).length;

    return {
        dias,
        respondidos: registros.length,
        energiaBaixa: conta("energia", ["baixa", "esgotada"]),
        energiaBoa: conta("energia", ["elevada", "equilibrada"]),
        sonoInsuficiente: conta("sono", ["insuficiente"]),
        sonoAgitado: conta("sono", ["agitado"]),
        apoioPausas: conta("apoio", ["pausas"]),
        apoioNada: conta("apoio", ["nada"])
    };
}

// Sugestões em tom de cuidado; nunca diagnóstico
function sugestoesDaSemana(resumo, analise) {
    const sugestoes = [];

    if (resumo.respondidos === 0) {
        return ["Responda ao formulário por alguns dias seguidos para ver como a sua semana está indo."];
    }

    if (resumo.energiaBaixa >= 3) {
        sugestoes.push(
            `Sua energia esteve baixa ou esgotada em ${pluralDias(resumo.energiaBaixa)}. ` +
            "Reduza o que der e proteja pelo menos um momento de descanso por dia."
        );
    } else if (resumo.respondidos >= 3 && resumo.energiaBoa === resumo.respondidos) {
        sugestoes.push("Sua energia se manteve boa ou equilibrada. Continue alternando estudo e descanso.");
    }

    if (resumo.sonoInsuficiente >= 3) {
        sugestoes.push(
            `Seu sono foi insuficiente em ${pluralDias(resumo.sonoInsuficiente)}. ` +
            "Respeitar o horário de sono reservado no calendário também é estudar."
        );
    } else if (resumo.sonoAgitado >= 3) {
        sugestoes.push(
            `Seu sono ficou agitado em ${pluralDias(resumo.sonoAgitado)}. ` +
            "Deixe os estudos mais pesados para o começo do dia e desacelere à noite."
        );
    }

    if (analise.gatilhos.includes("tarefas")) {
        sugestoes.push("Algumas tarefas ficaram acumuladas. Escolha uma ou duas essenciais por dia; o resto pode esperar.");
    }

    if (resumo.apoioPausas >= 3) {
        sugestoes.push(
            `Você pediu pausas em ${pluralDias(resumo.apoioPausas)}. ` +
            "Que tal blocos de estudo mais curtos, com intervalos maiores?"
        );
    }

    if (resumo.apoioNada >= 2) {
        sugestoes.push(
            `Em ${pluralDias(resumo.apoioNada)} você disse que não queria fazer nada. ` +
            "Tudo bem ter dias assim; se eles se repetirem, vale conversar com alguém de confiança."
        );
    }

    if (resumo.respondidos < 3) {
        sugestoes.push("Com 3 ou mais respostas na semana, o resultado fica mais completo.");
    }

    if (!sugestoes.length) sugestoes.push("Sua semana está equilibrada. Continue assim 💜");

    return sugestoes;
}

// =========================================================
// PAINEL "SUA SEMANA" (formulario.html)
// =========================================================

function bemEl(tag, classe, texto) {
    const e = document.createElement(tag);

    if (classe) e.className = classe;
    if (texto !== undefined && texto !== null) e.textContent = texto;

    return e;
}

function bemIcone(nome) {
    const i = bemEl("i", `fa-solid ${nome}`);

    i.setAttribute("aria-hidden", "true");

    return i;
}

function nomeDoDiaCurto(dataISO) {
    const nome = parseDataISO(dataISO)
        .toLocaleDateString("pt-BR", { weekday: "short" })
        .replace(".", "");

    return nome.charAt(0).toUpperCase() + nome.slice(1);
}

function celulaDaSemana(registro, campo, rotuloCampo, tabela) {
    const td = bemEl("td");
    const info = registro ? tabela[registro[campo]] : null;
    const ponto = bemEl("span", info ? `ponto ${info.tom}` : "ponto vazio");

    if (info) {
        ponto.title = `${rotuloCampo}: ${info.rotulo}`;
        ponto.appendChild(bemIcone(info.icone));
        ponto.appendChild(bemEl("span", "sr-only", info.rotulo));
    } else {
        ponto.title = "Sem resposta";
        ponto.appendChild(bemEl("span", null, "·")).setAttribute("aria-hidden", "true");
        ponto.appendChild(bemEl("span", "sr-only", "Sem resposta"));
    }

    td.appendChild(ponto);

    return td;
}

function montarTabelaDaSemana(resumo) {
    const hojeISO = formatarDataISO(new Date());
    const tabela = bemEl("table", "semana-tabela");

    tabela.appendChild(bemEl("caption", "sr-only", "Suas respostas dos últimos 7 dias"));

    const cabeca = bemEl("tr");
    const vazio = bemEl("th");

    vazio.setAttribute("scope", "col");
    vazio.appendChild(bemEl("span", "sr-only", "Pergunta"));
    cabeca.appendChild(vazio);

    resumo.dias.forEach(({ data }) => {
        const th = bemEl("th", data === hojeISO ? "hoje" : "");

        th.setAttribute("scope", "col");
        th.appendChild(bemEl("span", "dia-nome", nomeDoDiaCurto(data)));
        th.appendChild(bemEl("span", "dia-num", data.slice(8, 10)));
        cabeca.appendChild(th);
    });

    tabela.appendChild(bemEl("thead")).appendChild(cabeca);

    const corpo = bemEl("tbody");

    [
        ["Energia", "energia", ENERGIA_INFO],
        ["Sono", "sono", SONO_INFO],
        ["Apoio", "apoio", APOIO_INFO]
    ].forEach(([rotulo, campo, info]) => {
        const linha = bemEl("tr");
        const th = bemEl("th", "linha-rotulo", rotulo);

        th.setAttribute("scope", "row");
        linha.appendChild(th);

        resumo.dias.forEach(({ registro }) =>
            linha.appendChild(celulaDaSemana(registro, campo, rotulo, info))
        );

        corpo.appendChild(linha);
    });

    tabela.appendChild(corpo);

    const rolagem = bemEl("div", "semana-rolagem");

    rolagem.appendChild(tabela);

    return rolagem;
}

function montarLegenda() {
    const legenda = bemEl("p", "semana-legenda");

    [
        ["tom-bom", "bem"],
        ["tom-ok", "normal"],
        ["tom-atencao", "atenção"],
        ["tom-alerta", "cuidado"]
    ].forEach(([tom, texto]) => {
        const item = bemEl("span", "legenda-item");

        item.appendChild(bemEl("span", `legenda-bolinha ${tom}`));
        item.appendChild(document.createTextNode(texto));
        legenda.appendChild(item);
    });

    return legenda;
}

function montarResultadoDaSemana(resumo, analise) {
    const info = NIVEL_INFO[analise.nivel];
    const cartao = bemEl("div", `resultado-semana nivel-${analise.nivel}`);

    const topo = bemEl("div", "resultado-topo");
    const chip = bemEl("span", "chip-nivel");

    chip.appendChild(bemIcone(info.icone));
    chip.appendChild(document.createTextNode(` ${info.rotulo}`));
    topo.appendChild(chip);
    topo.appendChild(bemEl("span", "resultado-contagem", `${resumo.respondidos} de ${BEMESTAR.painelDias} dias respondidos`));
    cartao.appendChild(topo);

    cartao.appendChild(bemEl("h3", null, "Resultado da semana"));

    const lista = bemEl("ul", "resultado-lista");

    sugestoesDaSemana(resumo, analise).forEach(t => lista.appendChild(bemEl("li", null, t)));
    cartao.appendChild(lista);

    cartao.appendChild(bemEl(
        "p", "resultado-nota",
        "Isto não é um diagnóstico: é só um retrato da sua semana para você se cuidar."
    ));

    return cartao;
}

function montarStatusSemanaLeve(aoMudar) {
    if (!configuracaoRotina.semanaLeve) return null;

    const ate = configuracaoRotina.semanaLeveAte;
    const caixa = bemEl("div", "semana-leve-status");

    caixa.appendChild(bemIcone("fa-feather"));
    caixa.appendChild(bemEl(
        "span", null,
        ate ? `Semana leve ativa até ${dataCurtaBR(ate)}.` : "Semana leve ativa."
    ));

    const desligar = bemEl("button", "btn-texto", "Desligar");

    desligar.type = "button";
    desligar.addEventListener("click", () => {
        definirSemanaLeve(false);
        aoMudar();
    });

    caixa.appendChild(desligar);

    return caixa;
}

function montarApoioAgora() {
    const cartao = bemEl("div", "apoio-agora");

    cartao.appendChild(bemEl("h3", null, "Precisa de apoio agora?"));
    cartao.appendChild(bemEl(
        "p", null,
        "Você não precisa passar por isso sozinho(a). Respirar com calma ajuda, e conversar ajuda ainda mais."
    ));

    const respirar = bemEl("button", "btn-secundario");

    respirar.type = "button";
    respirar.appendChild(bemIcone("fa-wind"));
    respirar.appendChild(document.createTextNode(" Respiração guiada"));
    respirar.addEventListener("click", () => abrirRespiracao(respirar));
    cartao.appendChild(respirar);

    const contatos = bemEl("ul", "apoio-contatos");

    const cvv = bemEl("li");
    cvv.appendChild(document.createTextNode("CVV, gratuito e 24h: ligue "));
    const tel188 = bemEl("a", null, "188");
    tel188.href = "tel:188";
    cvv.appendChild(tel188);
    cvv.appendChild(document.createTextNode(" ou use o chat em "));
    const chat = bemEl("a", null, "cvv.org.br");
    chat.href = "https://cvv.org.br";
    chat.target = "_blank";
    chat.rel = "noopener noreferrer";
    cvv.appendChild(chat);
    cvv.appendChild(document.createTextNode("."));
    contatos.appendChild(cvv);

    contatos.appendChild(bemEl(
        "li", null,
        "Você também pode buscar acompanhamento psicológico na UBS ou no CAPS da sua cidade."
    ));

    const samu = bemEl("li");
    samu.appendChild(document.createTextNode("Em risco agora? Ligue "));
    const tel192 = bemEl("a", null, "192");
    tel192.href = "tel:192";
    samu.appendChild(tel192);
    samu.appendChild(document.createTextNode(" (SAMU)."));
    contatos.appendChild(samu);

    cartao.appendChild(contatos);

    return cartao;
}

function renderizarPainel(historico) {
    const alvo = document.getElementById("painel-semana");

    if (!alvo) return;

    const resumo = resumoSemanal(historico);
    const analise = analisarBemEstar(historico);

    alvo.replaceChildren();

    alvo.appendChild(bemEl("h2", null, "Sua semana"));
    alvo.appendChild(bemEl("p", "painel-sub", "Suas respostas dos últimos 7 dias"));
    alvo.appendChild(montarTabelaDaSemana(resumo));
    alvo.appendChild(montarLegenda());
    alvo.appendChild(montarResultadoDaSemana(resumo, analise));

    const leve = montarStatusSemanaLeve(() => renderizarPainel(historico));

    if (leve) alvo.appendChild(leve);

    if (analise.nivel === "severo") alvo.appendChild(montarApoioAgora());
}

// Marca de volta no formulário o que a pessoa já respondeu hoje
function preencherRespostasDeHoje(historico) {
    const hoje = historico.find(r => r.data === formatarDataISO(new Date()));

    if (!hoje) return false;

    ["energia", "sono", "apoio"].forEach(nome => {
        const opcao = document.querySelector(`input[name="${nome}"][value="${hoje[nome]}"]`);

        if (opcao) opcao.checked = true;
    });

    return true;
}

// =========================================================
// RESPIRAÇÃO GUIADA (inspire 4 · segure 4 · solte 6, 6 vezes)
// =========================================================

const RESPIRACAO = {
    ciclos: 6,
    fases: [
        { texto: "Inspire pelo nariz", seg: 4, escala: 1 },
        { texto: "Segure o ar", seg: 4, escala: 1 },
        { texto: "Solte devagar pela boca", seg: 6, escala: 0.55 }
    ]
};

function abrirRespiracao(quemAbriu = null) {
    const reduzir = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const esperar = ms => new Promise(r => setTimeout(r, ms));

    const fundo = bemEl("div", "resp-fundo");

    fundo.setAttribute("role", "dialog");
    fundo.setAttribute("aria-modal", "true");
    fundo.setAttribute("aria-label", "Respiração guiada");

    const caixa = bemEl("div", "resp-caixa");
    const area = bemEl("div", "resp-area");
    const circulo = bemEl("div", "resp-circulo");
    const contador = bemEl("span", "resp-contador", "");

    circulo.style.transform = `scale(${RESPIRACAO.fases[2].escala})`;
    circulo.appendChild(contador);
    area.appendChild(circulo);

    const fase = bemEl("p", "resp-fase", "Sente-se confortável e apoie os pés no chão.");

    fase.setAttribute("aria-live", "polite");

    const progresso = bemEl("p", "resp-progresso", `${RESPIRACAO.ciclos} ciclos de respiração`);
    const acoes = bemEl("div", "resp-acoes");
    const principal = bemEl("button", "btn-principal", "Começar");
    const fechar = bemEl("button", "btn-texto", "Fechar");

    principal.type = "button";
    fechar.type = "button";
    acoes.append(principal, fechar);
    caixa.append(area, fase, progresso, acoes);
    fundo.appendChild(caixa);

    let ficha = 0;

    function parar() {
        ficha++;
    }

    function encerrar() {
        parar();
        document.removeEventListener("keydown", aoTeclar);
        fundo.remove();

        if (quemAbriu && quemAbriu.focus) quemAbriu.focus();
    }

    function aoTeclar(ev) {
        if (ev.key === "Escape") {
            encerrar();
            return;
        }

        if (ev.key === "Tab") {
            const alvos = [principal, fechar];
            const i = alvos.indexOf(document.activeElement);
            const proximo = ev.shiftKey ? (i <= 0 ? alvos.length - 1 : i - 1) : (i + 1) % alvos.length;

            ev.preventDefault();
            alvos[proximo].focus();
        }
    }

    async function rodar() {
        const minha = ++ficha;

        principal.textContent = "Parar";

        for (let c = 1; c <= RESPIRACAO.ciclos; c++) {
            for (const f of RESPIRACAO.fases) {
                if (ficha !== minha) return;

                fase.textContent = f.texto;
                progresso.textContent = `Ciclo ${c} de ${RESPIRACAO.ciclos}`;
                circulo.style.transitionDuration = reduzir ? "0s" : `${f.seg}s`;
                circulo.style.transform = `scale(${f.escala})`;

                for (let s = f.seg; s >= 1; s--) {
                    contador.textContent = String(s);
                    await esperar(1000);

                    if (ficha !== minha) return;
                }
            }
        }

        contador.textContent = "";
        fase.textContent = "Muito bem. Como você está se sentindo agora?";
        progresso.textContent = "Se quiser, repita mais uma vez.";
        principal.textContent = "Repetir";
        ficha++;
    }

    principal.addEventListener("click", () => {
        if (principal.textContent === "Parar") {
            parar();
            contador.textContent = "";
            fase.textContent = "Pausado. Quando quiser, continue.";
            principal.textContent = "Começar";
            return;
        }

        rodar();
    });

    fechar.addEventListener("click", encerrar);
    fundo.addEventListener("click", ev => {
        if (ev.target === fundo) encerrar();
    });

    document.addEventListener("keydown", aoTeclar);
    document.body.appendChild(fundo);
    principal.focus();
}

// =========================================================
// ENVIO E INÍCIO DA PÁGINA
// =========================================================

// Chamada pelo botão "Ok" do formulario.html
async function enviarFormulario(ev) {
    ev.preventDefault();

    const botao = ev.currentTarget;

    if (botao.dataset.ocupado === "1") return;

    const pegar = nome =>
        document.querySelector(`input[name="${nome}"]:checked`)?.value;

    const resposta = {
        energia: pegar("energia"),
        sono: pegar("sono"),
        apoio: pegar("apoio")
    };

    if (!resposta.energia || !resposta.sono || !resposta.apoio) {
        await avisar("Responda as três perguntas para continuar.", { tipo: "aviso" });
        return;
    }

    botao.dataset.ocupado = "1";
    botao.style.pointerEvents = "none";

    try {
        const gravou = await salvarBemEstar(resposta);

        try {
            await carregarEventosDoSupabase();
        } catch (erro) {
            console.error(erro);
        }

        const historico = await carregarHistoricoBemEstar();
        const analise = analisarBemEstar(historico);

        let alivio = null;
        let salvouAlivio = true;

        if (analise.nivel !== "ok") {
            // Vale por 7 dias; dá para desligar antes aqui no painel ou em Perfil > Preferências
            definirSemanaLeve(true, 7);

            // Adia o que passou do novo limite para dias com folga
            alivio = aliviarSemanaLeve(events, new Date());

            if (alivio.movidas.length) salvouAlivio = await salvarEventosSalvos(events);
        }

        if (analise.nivel !== "ok") {
            const partes = [TEXTO_MODERADO];
            const doAlivio = textoDoAlivio(alivio, salvouAlivio);

            if (doAlivio) partes.push(doAlivio);
            if (analise.nivel === "severo") partes.push(TEXTO_APOIO);

            await avisar(partes.join("\n\n"), { titulo: "Cuidando de você 💜", tipo: "info" });
        } else if (!gravou) {
            await avisar(
                "Sua resposta ficou salva só neste aparelho porque não conseguimos falar com a nuvem agora.",
                { tipo: "aviso" }
            );
        } else {
            await avisar("Resposta registrada. Veja abaixo como está a sua semana.", { tipo: "sucesso" });
        }

        renderizarPainel(historico);
        botao.textContent = "Atualizar resposta";

        const painel = document.getElementById("painel-semana");
        const reduzir = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        if (painel && painel.scrollIntoView) painel.scrollIntoView({ behavior: reduzir ? "auto" : "smooth", block: "start" });
    } finally {
        botao.dataset.ocupado = "";
        botao.style.pointerEvents = "";
    }
}

// Chamada quando a página abre: mostra o painel e as respostas de hoje
async function iniciarFormulario() {
    const botao = document.getElementById("btn-enviar");

    botao.addEventListener("click", enviarFormulario);

    try {
        await carregarEventosDoSupabase();
    } catch (erro) {
        console.error(erro);
    }

    const historico = await carregarHistoricoBemEstar();

    if (preencherRespostasDeHoje(historico)) botao.textContent = "Atualizar resposta";

    renderizarPainel(historico);
}