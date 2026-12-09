document.addEventListener("DOMContentLoaded", () => {
  const $ = id => document.getElementById(id);

  const CHAVE_PERFIL = "carpeDiemPerfil";
  const CHAVE_META = "carpeDiemMeta";

  const AREAS = [
    ["ling", "Linguagens"],
    ["hum", "Ciências Humanas"],
    ["nat", "Ciências da Natureza"],
    ["mat", "Matemática"],
    ["red", "Redação"]
  ];
  // ARMAZENAMENTO LOCAL
  function ler(chave, padrao) {
    try {
      const dados = JSON.parse(localStorage.getItem(chave));
      return dados && typeof dados === "object" ? { ...padrao, ...dados } : { ...padrao };
    } catch {
      return { ...padrao };
    }
  }

  function gravar(chave, valor) {
    try {
      localStorage.setItem(chave, JSON.stringify(valor));
    } catch (erro) {
      console.error("Não foi possível salvar:", erro);
    }

    // Guarda o perfil e a meta na nuvem (só envia se mudou)
    salvarPerfilNaNuvem();
  }

  let perfil = ler(CHAVE_PERFIL, { nome: "", email: "", curso: "", universidade: "", ingresso: "" });

  function fmt(n) {
    return n.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
  }

  // PERFIL

  function nomeExibido() {
    return perfil.nome || localStorage.getItem("carpeDiem_nome") || "Estudante";
  }

  function mostrarPerfil() {
    $("display-name").textContent = nomeExibido();
    $("display-email").textContent = perfil.email || "E-mail não informado";
    $("display-course").textContent = perfil.curso || "Não informado";
    $("display-university").textContent = perfil.universidade || "Não informada";
    $("display-entry").textContent = perfil.ingresso || "Não informado";
  }

  const botaoEditar = $("edit-profile-btn");
  const formPerfil = $("profile-form");

  botaoEditar.addEventListener("click", () => {
    $("name").value = nomeExibido() === "Estudante" ? "" : nomeExibido();
    $("email").value = perfil.email;
    $("course").value = perfil.curso;
    $("university").value = perfil.universidade;
    $("entry").value = perfil.ingresso;

    formPerfil.classList.remove("hidden");
    botaoEditar.classList.add("hidden");
  });

  $("cancel-edit").addEventListener("click", () => {
    formPerfil.classList.add("hidden");
    botaoEditar.classList.remove("hidden");
  });

  formPerfil.addEventListener("submit", e => {
    e.preventDefault();

    perfil = {
      nome: $("name").value.trim(),
      email: $("email").value.trim(),
      curso: $("course").value.trim(),
      universidade: $("university").value.trim(),
      ingresso: $("entry").value,
      autoIngresso: perfil.autoIngresso
    };

    gravar(CHAVE_PERFIL, perfil);

    // O nome também alimenta a saudação da página inicial
    if (perfil.nome) localStorage.setItem("carpeDiem_nome", perfil.nome);

    mostrarPerfil();
    preencherMeta(true);

    formPerfil.classList.add("hidden");
    botaoEditar.classList.remove("hidden");

    toast("Perfil atualizado! 💜", "sucesso");

    // Vincula o e-mail à conta (permite entrar em outro aparelho)
    if (perfil.email) {
      vincularEmail(perfil.email).then(r => {
        if (r.ok && !r.ja) {
          avisar(
            `Enviamos um link de confirmação para ${perfil.email}. Abra o e-mail e toque no link para guardar sua conta e poder entrar em outros aparelhos.`,
            { titulo: "Confirme seu e-mail", tipo: "info" }
          );
        } else if (!r.ok && r.existe) {
          avisar(
            "Este e-mail já tem uma conta. Para usar aquela conta neste aparelho, toque em Sair e depois em “Já tenho conta” na tela inicial.",
            { titulo: "E-mail já cadastrado", tipo: "aviso" }
          );
        } else if (!r.ok) {
          avisar("Não foi possível vincular o e-mail agora: " + r.motivo, { tipo: "aviso" });
        }
      });
    }
  });

  const estado = {
    rows: [],
    doAno: [],
    registro: null,
    manual: false,
    modo: "nao-fiz",
    ignorarSalvo: false
  };

  const chaveRegistro = r => String(r.curso_id);
  const rotuloOpcao = r => `${r.curso} · ${r.universidade}${r.campus ? " — " + r.campus : ""}`;
  const maiuscula = t => t.charAt(0).toUpperCase() + t.slice(1);

  function debounce(fn, ms = 250) {
    let t;
    return (...args) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...args), ms);
    };
  }

  // Sem acento, minúsculas e sem caracteres que atrapalham o filtro
  function normalizar(texto) {
    return String(texto || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[%_,]/g, " ")
      .trim();
  }

  function numero(id) {
    const v = parseFloat($(id).value);
    return Number.isNaN(v) ? null : v;
  }

  function metodoAtual() {
    if (estado.registro) return estado.registro.metodo;
    return perfil.ingresso === "Vestibular próprio" ? "vestibular" : "sisu";
  }

  function corteAtual() {
    if (estado.registro) return Number(estado.registro.nota);
    if (estado.manual) return numero("manual-corte");
    return null;
  }

  function salvarMeta() {
    const notas = {};
    const pesos = {};

    AREAS.forEach(([k]) => {
      notas[k] = $("n-" + k).value;
      pesos[k] = $("w-" + k).value || "1";
    });

    gravar(CHAVE_META, {
      curso: $("goal-course").value.trim(),
      opcao: $("goal-uni").value,
      modalidade: $("goal-mod").value,
      manualCorte: $("manual-corte").value,
      modo: estado.modo,
      media: $("g-media").value,
      notas,
      pesos
    });
  }

  function limparPassos() {
    estado.rows = [];
    estado.doAno = [];
    estado.registro = null;
    estado.manual = false;

    ["uni-box", "sem-dados", "manual-box", "passo-corte", "passo-nota", "calc-result"]
      .forEach(id => $(id).classList.add("hidden"));

    $("goal-status").textContent = "";
  }

  const SINONIMOS = {
    advogado: "direito", advogada: "direito", advocacia: "direito",
    juiz: "direito", juiza: "direito", promotor: "direito", promotora: "direito",
    delegado: "direito", delegada: "direito", defensor: "direito", defensora: "direito",
    medico: "medicina", medica: "medicina",
    veterinario: "medicina veterinaria", veterinaria: "medicina veterinaria",
    "medico veterinario": "medicina veterinaria", "medica veterinaria": "medicina veterinaria",
    dentista: "odontologia", "cirurgiao dentista": "odontologia",
    psicologo: "psicologia", psicologa: "psicologia",
    enfermeiro: "enfermagem", enfermeira: "enfermagem",
    arquiteto: "arquitetura", arquiteta: "arquitetura",
    farmaceutico: "farmacia", farmaceutica: "farmacia",
    nutricionista: "nutricao",
    fisioterapeuta: "fisioterapia",
    fonoaudiologo: "fonoaudiologia", fonoaudiologa: "fonoaudiologia",
    "terapeuta ocupacional": "terapia ocupacional",
    biomedico: "biomedicina", biomedica: "biomedicina",
    biologo: "ciencias biologicas", biologa: "ciencias biologicas",
    contador: "ciencias contabeis", contadora: "ciencias contabeis",
    administrador: "administracao", administradora: "administracao",
    economista: "economia",
    jornalista: "jornalismo",
    publicitario: "publicidade", publicitaria: "publicidade",
    programador: "computacao", programadora: "computacao",
    desenvolvedor: "computacao", desenvolvedora: "computacao",
    "analista de sistemas": "sistemas de informacao",
    historiador: "historia", historiadora: "historia",
    geografo: "geografia", geografa: "geografia",
    geologo: "geologia", geologa: "geologia",
    quimico: "quimica", fisico: "fisica", fisica: "fisica",
    matematico: "matematica", matematica: "matematica",
    estatistico: "estatistica", estatistica: "estatistica",
    pedagogo: "pedagogia", pedagoga: "pedagogia",
    musico: "musica", designer: "design",
    agronomo: "agronomia", agronoma: "agronomia",
    zootecnista: "zootecnia",
    "assistente social": "servico social",
    bibliotecario: "biblioteconomia", bibliotecaria: "biblioteconomia",
    engenheiro: "engenharia", engenheira: "engenharia"
  };

  function sinonimoDe(termo) {
    if (SINONIMOS[termo]) return SINONIMOS[termo];

    const m = termo.match(/^engenheir[oa]\s+(.+)$/);
    if (m) return "engenharia " + m[1];

    // Começo da palavra (ex.: "advog" → direito), só com 4+ letras
    if (termo.length >= 4) {
      const chave = Object.keys(SINONIMOS).find(k => k.startsWith(termo));
      if (chave) return SINONIMOS[chave];
    }

    return null;
  }

  function exameDoPlano() {
    try {
      const p = typeof planoAtual === "function" ? planoAtual() : null;
      return p ? p.chave : null;
    } catch (erro) {
      return null;
    }
  }

  function exameComTabela() {
    const e = exameDoPlano();
    return e === "fuvest" || e === "unicamp" ? e : null;
  }

  const UNIVERSIDADE_DO_EXAME = { fuvest: "USP", unicamp: "Unicamp" };
  const URL_FONTE_UNICAMP = "https://www.comvest.unicamp.br/ingresso-2026/vestibular-2026/numero-de-acertos-para-2a-fase/";

  const ORDEM_UNICAMP = [
    "Não cotista|0", "Não cotista|20", "Não cotista|40", "Não cotista|60",
    "Cotista|0", "Cotista|20", "Cotista|40", "Cotista|60"
  ];

  const minuscula = t => t.charAt(0).toLowerCase() + t.slice(1);

  async function nomesDoExame(exame, termo) {
    const { data, error } = await supabaseClient
      .from("vestibular_notas_corte")
      .select("curso")
      .eq("exame", exame)
      .ilike("curso_busca", `%${termo}%`)
      .order("curso")
      .limit(400);

    if (error || !data) return [];

    return [...new Set(data.map(d => d.curso))].slice(0, 12);
  }

  async function cursosDoExame(exame, termo) {
    const consulta = () => supabaseClient.from("vestibular_notas_corte").select("*").eq("exame", exame);

    let r = await consulta().eq("curso_busca", termo).limit(1000);

    if (!r.error && (!r.data || !r.data.length)) {
      r = await consulta().ilike("curso_busca", `%${termo}%`).limit(1000);
    }

    if (r.error) return { data: null, error: r.error };

    const opcoes = new Map();

    (r.data || []).forEach(l => {
      const chave = exame === "fuvest" ? `fuvest:${l.codigo}` : `unicamp:${l.curso}|${l.turno}`;

      if (!opcoes.has(chave)) {
        opcoes.set(chave, {
          curso_id: chave,
          curso: l.curso,
          universidade: UNIVERSIDADE_DO_EXAME[exame],
          campus: exame === "fuvest" ? `carreira ${l.codigo}` : l.turno,
          metodo: "vestibular",
          exame,
          codigo: l.codigo,
          turno: l.turno
        });
      }
    });

    return { data: [...opcoes.values()], error: null };
  }

  function ofertaDeLinha(exame, l) {
    const nota = Number(l.nota);
    const oferta = {
      ano: l.ano,
      nota,
      metodo: "vestibular",
      vagas_ofertadas: l.vagas,
      concorrencia: l.vagas && l.inscritos ? l.inscritos / l.vagas : null,
      fonte_url: null
    };

    if (exame === "fuvest") {
      oferta.modalidade = minuscula(l.modalidade);  
      oferta.ordem = ["Ampla concorrência", "Escola pública", "Escola pública (PPI)"].indexOf(l.modalidade);
      oferta.rotulo_nota = "Sua pontuação na 1ª fase (de 0 a 90)";
      oferta.explicacao =
        "Pontos da 1ª fase (de 90) do último candidato convocado para a 2ª fase. " +
        "É a nota mínima para continuar no processo, não a nota final de aprovação." +
        (nota <= 27 ? " Nota 27 é o piso do edital (30% da prova): todos que chegaram a ela foram convocados." : "") +
        (l.nota_maxima != null ? ` Maior nota entre os convocados: ${l.nota_maxima}.` : "") +
        ` Fonte: ${l.fonte}.`;
      return oferta;
    }

    const chave = `${l.modalidade}|${l.paais}`;

    oferta.ordem = ORDEM_UNICAMP.indexOf(chave);
    oferta.modalidade = chave === "Não cotista|0" ? "ampla concorrência" : `${minuscula(l.modalidade)} · PAAIS ${l.paais}`;
    oferta.rotulo_nota = "Seus acertos na 1ª fase (de 0 a 72)";
    oferta.fonte_url = URL_FONTE_UNICAMP;
    oferta.explicacao =
      "Número de acertos (de 72 questões) do último candidato convocado para a 2ª fase no Vestibular Unicamp 2026, " +
      "como publicado pela Comvest. Não é um número fixo: a Comvest convoca por nota padronizada (550 pontos ou mais) " +
      "dentro do limite de cada curso, então o valor de um ano é só uma referência para o seguinte. " +
      "PAAIS é o bônus para quem estudou em escola pública: 20 pontos (Ensino Fundamental II), " +
      "40 (Ensino Médio) ou 60 (os dois), somados à nota padronizada." +
      (l.fonte ? ` Fonte: ${l.fonte}.` : "");

    return oferta;
  }

  async function ofertasDoExame(exame, base) {
    let consulta = supabaseClient.from("vestibular_notas_corte").select("*").eq("exame", exame);

    consulta = exame === "fuvest"
      ? consulta.eq("codigo", base.codigo)
      : consulta.eq("curso", base.curso).eq("turno", base.turno);

    const { data, error } = await consulta;

    if (error) return { data: null, error };

    return { data: (data || []).map(l => ofertaDeLinha(exame, l)), error: null };
  }

  function ordenarModalidades(lista) {
    const ordem = new Map();

    lista.forEach(r => {
      if (!ordem.has(r.modalidade)) ordem.set(r.modalidade, r.ordem ?? null);
    });

    return [...ordem.keys()].sort((a, b) => {
      const oa = ordem.get(a);
      const ob = ordem.get(b);

      if (oa !== null && ob !== null) return oa - ob;

      return a === "ampla concorrência" ? -1 : b === "ampla concorrência" ? 1 : a.localeCompare(b, "pt-BR");
    });
  }

  function ajustarCaixaDeOpcao(quantidade) {
    const exame = exameComTabela();
    const rotulo = document.querySelector('label[for="goal-uni"]');

    if (rotulo) {
      rotulo.textContent = exame === "fuvest" ? "Qual carreira?" : exame === "unicamp" ? "Qual turno?" : "Em qual universidade?";
    }

    if (exame && quantidade === 1) $("uni-box").classList.add("hidden");
  }

  // ---------- ITA: não há nota de corte por curso ----------

  const CRITERIOS_ITA_PADRAO = [
    { titulo: "Vagas", valor: "180", detalhe: "144 de ampla concorrência e 36 de cotas raciais.", fonte: "Edital ITA 2026 (retificado), item 2.3.1" },
    { titulo: "Escolha do curso", valor: "Depois de entrar", detalhe: "Não há curso na inscrição: a especialidade é escolhida durante o 4º semestre do Curso Fundamental. Por isso não existe nota de corte por curso.", fonte: "Edital ITA 2026 (retificado), item 2.4.3" },
    { titulo: "Habilitação para a 2ª fase", valor: "Mínimo de 5 acertos em cada bloco de 12 questões (Matemática, Física, Química e Inglês) e média da 1ª fase ≥ 5,0", detalhe: "Só são convocados os 560 melhores da ampla concorrência e os 140 melhores das cotas raciais.", fonte: "Edital ITA 2026 (retificado), item 4.6.2" },
    { titulo: "Habilitação final", valor: "Média geral ≥ 5,0 e nota ≥ 4,0 em cada disciplina", detalhe: "A classificação final é em ordem decrescente de média geral, separada entre ampla concorrência e cotistas.", fonte: "Edital ITA 2026 (retificado), item 4.9.1" },
    { titulo: "Eliminação em Português", valor: "Redação abaixo de 4,0 ou até 5 acertos nas 15 questões objetivas de Português", detalhe: "Qualquer um dos dois casos elimina o candidato.", fonte: "Edital ITA 2026 (retificado), item 4.6.6.3.1" },
    { titulo: "Nota de corte", valor: "Não consta do edital", detalhe: "Quem entra depende da média dos demais candidatos. A média 5,0 é o piso para ser habilitado, não uma previsão de aprovação.", fonte: "Edital ITA 2026 (retificado), item 4.9.1" }
  ];

  async function iniciarPainelITA() {
    if (exameDoPlano() !== "ita") return;

    const secao = document.querySelector(".university-section");

    if (!secao || $("painel-ita")) return;

    // Esconde a busca de curso/universidade (que é do SISU) e a explicação de nota de corte
    secao.querySelectorAll(".passo").forEach(p => p.classList.add("hidden"));

    const ajuda = secao.querySelector("details.ajuda");
    if (ajuda) ajuda.classList.add("hidden");

    const subtitulo = secao.querySelector(".section-heading p");
    if (subtitulo) subtitulo.textContent = "O ITA não usa nota de corte por curso. Veja o que o edital exige.";

    let criterios = CRITERIOS_ITA_PADRAO;

    try {
      const { data, error } = await supabaseClient
        .from("vestibular_criterios")
        .select("titulo, valor, detalhe, fonte")
        .eq("exame", "ita")
        .order("id");

      if (!error && data && data.length) criterios = data;
    } catch (erro) {
      console.error(erro);
    }

    const painel = document.createElement("div");
    painel.id = "painel-ita";
    painel.className = "passo";

    const titulo = document.createElement("h3");
    titulo.textContent = "ITA: o que você precisa para entrar";
    painel.appendChild(titulo);

    criterios.forEach(c => {
      const item = document.createElement("div");
      item.style.cssText = "border-left:3px solid #c795b5;padding:2px 0 2px 12px;margin:0 0 14px;";

      const nome = document.createElement("strong");
      nome.textContent = c.titulo;

      const valor = document.createElement("p");
      valor.style.cssText = "margin:2px 0;font-weight:600;";
      valor.textContent = c.valor || "";

      item.append(nome, valor);

      if (c.detalhe) {
        const detalhe = document.createElement("p");
        detalhe.style.cssText = "margin:2px 0;font-size:13px;";
        detalhe.textContent = c.detalhe;
        item.appendChild(detalhe);
      }

      if (c.fonte) {
        const fonte = document.createElement("p");
        fonte.className = "goal-meta";
        fonte.style.cssText = "margin:2px 0;opacity:.7;";
        fonte.textContent = "Fonte: " + c.fonte;
        item.appendChild(fonte);
      }

      painel.appendChild(item);
    });

    painel.appendChild(botaoCronograma());
    secao.appendChild(painel);
  }

  async function sugerirCursos() {
    const termo = normalizar($("goal-course").value);
    const lista = $("lista-cursos");

    if (termo.length < 2) {
      lista.replaceChildren();
      return;
    }

    const exame = exameComTabela();

    if (exame) {
      const nomes = await nomesDoExame(exame, termo);

      lista.replaceChildren(...nomes.map(n => {
        const o = document.createElement("option");
        o.value = n;
        return o;
      }));
      return;
    }

    const buscarNomes = t => supabaseClient
      .from("sisu_nomes_cursos")
      .select("curso")
      .ilike("curso_busca", `%${t}%`)
      .order("curso")
      .limit(12);

    let { data, error } = await buscarNomes(termo);

    if (!error && (!data || !data.length)) {
      const alternativo = sinonimoDe(termo);
      if (alternativo) {
        ({ data, error } = await buscarNomes(alternativo));
      }
    }

    if (error || !data) return;

    lista.replaceChildren(...data.map(d => {
      const o = document.createElement("option");
      o.value = d.curso;
      return o;
    }));
  }

  async function carregarCurso() {
    const curso = $("goal-course").value.trim();
    const salvo = estado.ignorarSalvo ? {} : ler(CHAVE_META, {});

    estado.ignorarSalvo = false;
    limparPassos();
    if (exameDoPlano() === "ita") return;
    if (curso.length < 2) return;

    $("goal-status").textContent = "Procurando...";

   const consulta = () => supabaseClient.from("sisu_cursos").select("*");
   const buscar = async t => {
  if (exameComTabela()) {
    return await cursosDoExame(exameComTabela(), t);
  }

  let r = await consulta()
    .eq("curso_busca", t)
    .order("universidade").order("campus")
    .limit(1000);

  if (!r.error && (!r.data || !r.data.length)) {
    r = await consulta()
      .ilike("curso_busca", `%${t}%`)
      .order("universidade").order("campus")
      .limit(1000);
  }

  return r;
};

    const termo = normalizar(curso);

    let { data, error } = await buscar(termo);
    let alternativo = null;

    // Nada com esse nome? Tenta pela profissão (advogada → Direito)
    if (!error && (!data || !data.length)) {
      alternativo = sinonimoDe(termo);
      if (alternativo) ({ data, error } = await buscar(alternativo));
    }

    if (error) {
      console.error(error);
      $("goal-status").textContent = "Não foi possível consultar agora. Tente de novo em instantes.";
      return;
    }

    estado.rows = data || [];

    if (!estado.rows.length) {
      $("goal-status").textContent = "Dica: busque pelo nome do curso, como Direito, Medicina ou Engenharia Civil.";
      $("sem-dados").classList.remove("hidden");
      return;
    }

    popularUniversidades(salvo);

    if (alternativo && !$("goal-uni").value) {
      $("goal-status").textContent = `Mostrando as opções de ${maiuscula(alternativo)}. Escolha a universidade.`;
    } else if (estado.rows.length >= 1000 && !$("goal-uni").value) {
      $("goal-status").textContent = "Muitos resultados. Digite o nome completo do curso para ver todas as opções.";
    }
  }

  function popularUniversidades(salvo) {
    const mapa = new Map();

    estado.rows.forEach(r => {
      const k = chaveRegistro(r);
      if (!mapa.has(k)) mapa.set(k, r);
    });

    const sel = $("goal-uni");

    sel.replaceChildren(new Option("Escolha a universidade", ""));

    [...mapa.entries()]
      .sort((a, b) => rotuloOpcao(a[1]).localeCompare(rotuloOpcao(b[1]), "pt-BR"))
      .forEach(([k, r]) => sel.appendChild(new Option(rotuloOpcao(r), k)));

    $("uni-box").classList.remove("hidden");

    let escolha = "";

    if (salvo.opcao && mapa.has(salvo.opcao)) {
      escolha = salvo.opcao;
    } else if (perfil.universidade) {
      const alvo = normalizar(perfil.universidade);
      const achou = [...mapa.entries()].find(([, r]) =>
        normalizar(r.universidade).includes(alvo) || normalizar(r.universidade_nome).includes(alvo)
      );
      if (achou) escolha = achou[0];
    }

    if (!escolha && mapa.size === 1) escolha = [...mapa.keys()][0];

       sel.value = escolha;

    ajustarCaixaDeOpcao(mapa.size);

    if (escolha) {
      escolherOpcao(salvo.modalidade);
    } else {
      $("goal-status").textContent = exameComTabela()
        ? "Escolha a opção para ver a nota."
        : "Escolha a universidade para ver a nota.";
    }
  }

  // ---------- Passo 2: meta ----------

  async function escolherOpcao(modalidadeSalva) {
    const chave = $("goal-uni").value;

    $("passo-corte").classList.add("hidden");
    $("passo-nota").classList.add("hidden");
    $("calc-result").classList.add("hidden");
    estado.registro = null;

    if (!chave) return;

    const base = estado.rows.find(r => chaveRegistro(r) === chave);

    if (!base) return;

    $("goal-status").textContent = "Buscando as notas de corte...";

    const { data, error } =exameComTabela()
    ? await ofertasDoExame(exameComTabela(),base)
    : await supabaseClient
      .from("sisu_ofertas")
      .select("*")
      .eq("curso_id", base.curso_id);

    // Se a pessoa trocou de opção enquanto carregava, ignora esta resposta
    if ($("goal-uni").value !== chave) return;

    if (error) {
      console.error(error);
      $("goal-status").textContent = "Não foi possível consultar agora. Tente de novo em instantes.";
      return;
    }

    estado.doAno = (data || []).map(o => ({ ...base, ...o }));

    if (!estado.doAno.length) {
      $("goal-status").textContent = "";
      $("sem-dados").classList.remove("hidden");
      return;
    }

    const mods = ordenarModalidades(estado.doAno);

    const selMod = $("goal-mod");

    selMod.replaceChildren(...mods.map(m =>
      new Option(m === "ampla concorrência" ? "Ampla concorrência (sem cotas)" : maiuscula(m), m)
    ));

    selMod.value = mods.includes(modalidadeSalva) ? modalidadeSalva : mods[0];

    $("mod-box").classList.toggle("hidden", mods.length < 2);
    $("goal-status").textContent = "";

    mostrarMeta();
  }

  function mostrarMeta() {
    const mod = $("goal-mod").value;

    const r = estado.doAno
      .filter(x => x.modalidade === mod)
      .sort((a, b) => b.nota - a.nota)[0] || estado.doAno[0];

    estado.registro = r;

    // Pesos reais desta oferta do SISU (a calculadora usa esses valores)
    if (r.metodo === "sisu" && r.peso_linguagens != null) {
      const pesosOferta = {
        ling: r.peso_linguagens,
        hum: r.peso_ciencias_humanas,
        nat: r.peso_ciencias_natureza,
        mat: r.peso_matematica,
        red: r.peso_redacao
      };

      AREAS.forEach(([k]) => {
        $("w-" + k).step = "any";
        $("w-" + k).value = pesosOferta[k];
      });
    }

    const card = $("goal-card");
    card.replaceChildren();

    const topo = document.createElement("p");
    topo.className = "goal-top";
    topo.textContent = "Sua meta";

    const num = document.createElement("div");
    num.className = "goal-num";
    num.textContent = fmt(Number(r.nota));

    const desc = document.createElement("p");
    desc.className = "goal-desc";
    desc.textContent = `${r.curso} — ${r.universidade}${r.campus ? " (" + r.campus + ")" : ""}`;

    const meta = document.createElement("p");
    meta.className = "goal-meta";
    meta.textContent = `Nota de corte de ${r.ano} · ${maiuscula(r.modalidade)}`;

    if (r.vagas_ofertadas != null) {
      meta.textContent += ` · ${r.vagas_ofertadas} vaga(s)` +
        (r.concorrencia ? ` · ${fmt(Number(r.concorrencia))} candidatos por vaga` : "");
    }

    card.append(topo, num, desc, meta);

     if (r.explicacao) {
      const explicacao = document.createElement("p");
      explicacao.className = "goal-meta";
      explicacao.textContent = r.explicacao;
      card.appendChild(explicacao);
    }

    if (r.fonte_url && /^https?:\/\//i.test(r.fonte_url)) {
      const link = document.createElement("a");
      link.href = r.fonte_url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Ver fonte ↗";
      card.appendChild(link);
    }

    $("passo-corte").classList.remove("hidden");
    $("passo-nota").classList.remove("hidden");

    atualizarPasso3();
    salvarMeta();
  }

  // ---------- Passo 3: como estou ----------

  function definirModo(modo) {
    estado.modo = modo;

    document.querySelectorAll("#modo-chips .chip").forEach(c =>
      c.classList.toggle("ativo", c.dataset.modo === modo)
    );

    $("entrada-media").classList.toggle("hidden", modo !== "media");
    $("entrada-areas").classList.toggle("hidden", modo !== "detalhar");
  }

  function atualizarPasso3() {
    const sisu = metodoAtual() === "sisu";

    $("chip-detalhar").classList.toggle("hidden", !sisu);

    if (!sisu && estado.modo === "detalhar") estado.modo = "media";

    $("media-label").textContent = sisu
      ? "Sua média no ENEM (de 0 a 1000)"
      : (estado.registro && estado.registro.rotulo_nota) || "Sua pontuação (na mesma escala da nota de corte)";

    definirModo(estado.modo);
  }

  function linha(texto, forte = false) {
    const p = document.createElement(forte ? "strong" : "p");
    p.textContent = texto;
    return p;
  }

  function botaoCronograma() {
    const a = document.createElement("a");
    a.className = "link-button";
    a.href = "calendario.html";
    a.style.marginTop = "12px";
    a.innerHTML = '<i class="fas fa-calendar-days"></i> ';
    a.append("Ver meu cronograma");
    return a;
  }

  function calcular() {
    const corte = corteAtual();

    if (corte === null || Number.isNaN(corte) || corte <= 0) {
      avisar("Digite a nota de corte para continuar.", { titulo: "Falta a nota de corte", tipo: "aviso" });
      return;
    }

    const sisu = metodoAtual() === "sisu";
    const caixa = $("calc-result");

    caixa.replaceChildren();

    // Quem ainda não fez a prova só vê a meta e vai para o cronograma
    if (estado.modo === "nao-fiz") {
      caixa.className = "calc-result falta";
      caixa.append(
        linha(`Sua meta é chegar perto de ${fmt(corte)} pontos.`, true),
        linha("Tudo bem não ter feito a prova ainda. Comece pelo seu cronograma de estudos e volte aqui depois de um simulado para ver onde você está."),
        botaoCronograma()
      );
      caixa.classList.remove("hidden");
      salvarMeta();
      return;
    }

    let minha;
    let somaPesos = 0;
    const areas = [];

    if (estado.modo === "detalhar" && sisu) {
      let soma = 0;

      for (const [k, nome] of AREAS) {
        const nota = numero("n-" + k);
        let peso = numero("w-" + k);

        if (peso === null || peso <= 0) peso = 1;

        if (nota === null || nota < 0 || nota > 1000) {
          avisar(`Informe uma nota entre 0 e 1000 em ${nome}.`, { tipo: "aviso" });
          return;
        }

        soma += nota * peso;
        somaPesos += peso;
        areas.push({ nome, nota, peso });
      }

      minha = soma / somaPesos;
    } else {
      minha = numero("g-media");

      if (minha === null || minha < 0 || (sisu && minha > 1000)) {
        avisar(sisu ? "Informe sua média entre 0 e 1000." : "Informe sua pontuação.", { tipo: "aviso" });
        return;
      }
    }

    const diferenca = minha - corte;

    caixa.className = "calc-result " + (diferenca >= 0 ? "ok" : "falta");
    caixa.appendChild(linha(`Sua nota: ${fmt(minha)} · Meta: ${fmt(corte)}`));

    if (diferenca >= 0) {
      caixa.append(
        linha(`Você já está ${fmt(diferenca)} ponto(s) acima da nota de corte de referência. 🎉`, true),
        linha("O corte muda a cada ano, então vale manter uma margem. E sem abrir mão do descanso!")
      );
    } else {
      const falta = -diferenca;
      const pouco = falta / corte <= 0.05;

      caixa.appendChild(linha(
        pouco
          ? `Falta pouco: só ${fmt(falta)} ponto(s) para a meta.`
          : `Faltam ${fmt(falta)} ponto(s) para a meta. É um caminho, não um muro.`,
        true
      ));

      if (estado.modo === "detalhar" && sisu) {
        const caminhos = areas
          .map(a => ({ ...a, subir: falta * somaPesos / a.peso }))
          .filter(a => a.nota + a.subir <= 1000)
          .sort((x, y) => x.subir - y.subir)
          .slice(0, 3);

        if (caminhos.length) {
          caixa.appendChild(linha("Subindo só uma área, por exemplo:"));

          const ul = document.createElement("ul");

          caminhos.forEach(a => {
            const li = document.createElement("li");
            li.textContent = `${a.nome}: +${fmt(a.subir)} pontos (de ${fmt(a.nota)} para ${fmt(a.nota + a.subir)})`;
            ul.appendChild(li);
          });

          caixa.appendChild(ul);
        }
      }

      caixa.appendChild(botaoCronograma());
    }

    caixa.appendChild(linha("Referência histórica: não garante aprovação. Confira o edital."));
    caixa.classList.remove("hidden");

    salvarMeta();
  }

  // ---------- Curso sem dados ----------

  $("pedir-nota").addEventListener("click", async () => {
    const botao = $("pedir-nota");
    botao.disabled = true;

    const { error } = await supabaseClient.from("pedidos_nota").insert({
      curso: $("goal-course").value.trim().slice(0, 100),
      universidade: (perfil.universidade || "").slice(0, 100) || null
    });

    if (error) {
      console.error(error);
      botao.disabled = false;
      avisar("Não foi possível enviar agora. Tente de novo mais tarde.", { tipo: "aviso" });
      return;
    }

    toast("Anotado! Vamos tentar incluir este curso em breve 💜", "sucesso");
  });

  $("digitar-nota").addEventListener("click", () => {
    estado.manual = true;

    $("manual-box").classList.remove("hidden");
    $("passo-nota").classList.remove("hidden");

    atualizarPasso3();
    $("manual-corte").focus();
  });

  // ---------- Ligações ----------

  $("goal-course").addEventListener("input", debounce(sugerirCursos));

  $("goal-course").addEventListener("change", () => {
    estado.ignorarSalvo = false;
    carregarCurso();
  });

  $("goal-uni").addEventListener("change", () => {
    escolherOpcao();
    salvarMeta();
  });

  $("goal-mod").addEventListener("change", mostrarMeta);

  $("modo-chips").addEventListener("click", e => {
    const botao = e.target.closest("[data-modo]");
    if (!botao) return;

    definirModo(botao.dataset.modo);
    salvarMeta();
  });

  $("calc-btn").addEventListener("click", calcular);

  ["g-media", "manual-corte"].forEach(id => $(id).addEventListener("change", salvarMeta));

  AREAS.forEach(([k]) => {
    $("n-" + k).addEventListener("change", salvarMeta);
    $("w-" + k).addEventListener("change", salvarMeta);
  });

  // Preenche a tela com o perfil e com a meta salva.
  // `sobrepor` = true: o perfil recém-editado vence a meta salva.
  function preencherMeta(sobrepor = false) {
    const m = ler(CHAVE_META, {});

    $("goal-course").value = (sobrepor ? (perfil.curso || m.curso) : (m.curso || perfil.curso)) || "";
    $("g-media").value = m.media ?? "";
    $("manual-corte").value = m.manualCorte ?? "";

    AREAS.forEach(([k]) => {
      if (m.notas && m.notas[k] !== undefined) $("n-" + k).value = m.notas[k];
      if (m.pesos && m.pesos[k]) $("w-" + k).value = m.pesos[k];
    });

    estado.modo = m.modo || "nao-fiz";
    definirModo(estado.modo);

    estado.ignorarSalvo = sobrepor;

    if ($("goal-course").value.trim().length >= 2) carregarCurso();
  }

  // =========================================================
  // LEMBRETES (notificações)
  // =========================================================

  const chaveNotif = $("notifications");
  const textoNotif = $("notif-status");

  // Sugestões de pausa e lembrete de fim do dia (só funcionam com os lembretes ativos)
  let prefsAtuais = typeof PREFS_PADRAO !== "undefined" ? { ...PREFS_PADRAO } : {};
  const chavePausas = $("pref-pausas");
  const chaveCheckin = $("pref-checkin");

  function atualizarPrefsExtras(ativo) {
    chavePausas.disabled = !ativo;
    chaveCheckin.disabled = !ativo;
  }

  async function salvarPrefExtra(chave, valor) {
    prefsAtuais = { ...prefsAtuais, [chave]: valor };

    const ok = await salvarPreferencias(prefsAtuais);

    if (!ok) toast("Não foi possível salvar agora. Tente de novo.", "aviso");
  }

  chavePausas.addEventListener("change", () => salvarPrefExtra("pausas", chavePausas.checked));
  chaveCheckin.addEventListener("change", () => salvarPrefExtra("checkin", chaveCheckin.checked));

  async function iniciarNotificacoes() {
    if (typeof suportaPush !== "function") {
      chaveNotif.disabled = true;
      atualizarPrefsExtras(false);
      return;
    }

    if (!suportaPush()) {
      chaveNotif.disabled = true;
      atualizarPrefsExtras(false);
      textoNotif.textContent = ehIOS() && !estaInstalado()
        ? "No iPhone, toque em Compartilhar e em “Adicionar à Tela de Início”. Depois abra o Carpe Diem pelo ícone."
        : "Este navegador não suporta notificações.";
      return;
    }

    const estado = await statusLembretes();

    chaveNotif.checked = estado.ativo;

    prefsAtuais = estado.prefs ? { ...estado.prefs } : prefsAtuais;
    chavePausas.checked = prefsAtuais.pausas !== false;
    chaveCheckin.checked = prefsAtuais.checkin !== false;
    atualizarPrefsExtras(estado.ativo);

    if (estado.permissao === "denied") {
      textoNotif.textContent = "As notificações estão bloqueadas neste navegador. Libere nas configurações do site.";
    }
  }

  chaveNotif.addEventListener("change", async () => {
    chaveNotif.disabled = true;

    if (chaveNotif.checked) {
      textoNotif.textContent = "Ativando...";

      const resultado = await ativarLembretes();

      if (!resultado.ok) {
        chaveNotif.checked = false;
        textoNotif.textContent = resultado.motivo;
      } else {
        textoNotif.textContent = "";
        toast("Lembretes ativados neste aparelho 💜", "sucesso");
      }
    } else {
      await desativarLembretes();
      textoNotif.textContent = "";
      toast("Lembretes desativados.", "info", 2200);
    }

    if (chaveNotif.checked) {
      prefsAtuais = typeof PREFS_PADRAO !== "undefined" ? { ...PREFS_PADRAO } : {};
      chavePausas.checked = true;
      chaveCheckin.checked = true;
    }

    atualizarPrefsExtras(chaveNotif.checked);
    chaveNotif.disabled = false;
  });

  // =========================================================
  // GERENCIAMENTO
  // =========================================================

  async function apagarTarefasDoUsuario() {
    await garantirSessao();

    const { error } = await supabaseClient
      .from("events")
      .delete()
      .eq("user_id", obterUsuarioId());

    if (error) throw error;

    events = [];
  }

  function limparDadosLocais() {
    localStorage.removeItem(CHAVE_PERFIL);
    localStorage.removeItem(CHAVE_META);
  }

  // ---- Meu cronograma ----------------------------------------------------
  function atualizarCartaoCronograma() {
    const plano = typeof planoAtual === "function" ? planoAtual() : null;

    $("plano-status").textContent = plano
      ? `Você está usando o cronograma pronto: ${plano.nome}.`
      : "Você está montando o seu próprio cronograma.";

    $("plano-trocar").style.display = plano ? "" : "none";
    $("plano-parar").style.display = plano ? "" : "none";
    $("plano-usar").style.display = plano ? "none" : "";
  }

  $("plano-trocar").addEventListener("click", () => { window.location.href = "escolher-vestibular.html"; });
  $("plano-usar").addEventListener("click", () => { window.location.href = "escolher-vestibular.html"; });

  $("plano-parar").addEventListener("click", async () => {
    const ok = await confirmar(
      "Os blocos futuros ainda não feitos do plano serão removidos. Blocos concluídos, tarefas fixas e as suas ficam. Você pode escolher um plano de novo quando quiser.",
      { titulo: "Parar de usar o cronograma pronto", confirmar: "Parar", cancelar: "Cancelar" }
    );

    if (!ok) return;

    const botao = $("plano-parar");
    botao.disabled = true;

    const r = await pararPlano();

    botao.disabled = false;

    if (!r.ok) {
      avisar("Não foi possível parar o plano agora. " + (ultimoErroSupabase || "Tente de novo."), { tipo: "erro" });
      return;
    }

    atualizarCartaoCronograma();
    toast(`Cronograma pronto desativado. ${r.removidos} bloco(s) removido(s).`, "sucesso", 3200);
  });

  atualizarCartaoCronograma();

  // ---- Semana leve -------------------------------------------------------
  const chaveLeve = $("pref-semana-leve");

  function mostrarSemanaLeve() {
    chaveLeve.checked = Boolean(configuracaoRotina.semanaLeve);

    const ate = configuracaoRotina.semanaLeveAte;

    $("semana-leve-status").textContent =
      configuracaoRotina.semanaLeve && ate ? `Ativa até ${dataCurtaBR(ate)}.` : "";
  }

  chaveLeve.addEventListener("change", () => {
    definirSemanaLeve(chaveLeve.checked);
    mostrarSemanaLeve();
    toast(chaveLeve.checked ? "Semana leve ativada por 7 dias 💜" : "Semana leve desativada.", "info", 2400);
  });

  mostrarSemanaLeve();

  // ---- Apagar todas as tarefas ------------------------------------------
  $("restore-btn").addEventListener("click", async () => {
    const ok = await confirmar(
      "Todas as tarefas serão apagadas, inclusive as fixas e as que você criou, e o plano pronto será desativado. Perfil e meta continuam salvos. Não dá para desfazer.",
      { titulo: "Apagar todas as tarefas", confirmar: "Apagar", cancelar: "Cancelar", perigo: true }
    );

    if (!ok) return;

    try {
      await apagarTarefasDoUsuario();
      localStorage.removeItem("carpeDiem_plano");
      await salvarPerfilNaNuvem();

      atualizarCartaoCronograma();
      toast("Tarefas apagadas. Use “Meu cronograma” para começar de novo.", "sucesso", 3500);
    } catch (erro) {
      console.error(erro);
      avisar("Não foi possível apagar as tarefas: " + (erro.message || erro), { tipo: "erro" });
    }
  });

  // Como comTempo, mas quando estoura o tempo AVISA (rejeita) em vez de seguir em silêncio
  function comLimite(promessa, ms, mensagem) {
    return new Promise((resolve, reject) => {
      const relogio = setTimeout(() => reject(new Error(mensagem)), ms);

      Promise.resolve(promessa).then(
        valor => { clearTimeout(relogio); resolve(valor); },
        erro => { clearTimeout(relogio); reject(erro); }
      );
    });
  }

  $("delete-btn").addEventListener("click", async () => {
    const ok = await confirmar(
      "Isso apaga tudo: perfil, tarefas, respostas do formulário e configurações, neste aparelho e na nuvem. " +
      "Você volta para a tela inicial para recomeçar. Não dá para desfazer.",
      { titulo: "Apagar meus dados", confirmar: "Apagar tudo", cancelar: "Cancelar", perigo: true }
    );

    if (!ok) return;

    const botao = $("delete-btn");
    botao.disabled = true;

    toast("Apagando seus dados…", "info", 2500);

    try {
      // Sem sessão não dá para saber de quem são os dados: melhor parar do que apagar "nada" em silêncio
      if (!(await garantirSessao())) throw new Error("Sem conexão com a conta.");

      const usuario = obterUsuarioId();

      if (!usuario || usuario === "anonimo") throw new Error("Não foi possível identificar a sua conta.");

      // 1) O que é essencial: se falhar, nada é apagado do aparelho e dá para tentar de novo
      const SEM_RESPOSTA = "O servidor não respondeu. Verifique a internet.";

      await comLimite(apagarTarefasDoUsuario(), 20000, SEM_RESPOSTA);

      const { error: erroBemEstar } = await comLimite(
        supabaseClient.from("bem_estar").delete().eq("user_id", usuario),
        20000,
        SEM_RESPOSTA
      );

      if (erroBemEstar) throw erroBemEstar;

      // 2) O restante: se algum falhar, só registra e segue
      for (const tabela of ["perfil_usuario", "push_subscriptions"]) {
        try {
          const { error } = await comLimite(
            supabaseClient.from(tabela).delete().eq("user_id", usuario), 10000, "sem resposta"
          );
          if (error) console.error(`Não foi possível limpar ${tabela}:`, error);
        } catch (erro) {
          console.error(`Não foi possível limpar ${tabela}:`, erro);
        }
      }

      await comTempo(desativarLembretes(), 5000);

      // 3) Encerra a sessão e limpa o aparelho (inclui a marca de "primeiro acesso")
      await comTempo(supabaseClient.auth.signOut(), 5000);

      limparDadosLocais();
      iniciarNovoUsuario();

      // Primeira tela: lá a pessoa escolhe como começar e cadastra os dados de novo
      window.location.replace("welcome.html");
    } catch (erro) {
      console.error(erro);
      botao.disabled = false;
      avisar("Não foi possível apagar os dados: " + (erro.message || erro) + " Nada foi removido deste aparelho. Tente de novo.", { tipo: "erro" });
    }
  });

  $("entrar-btn").addEventListener("click", async () => {
    const ok = await confirmar(
      "Ao entrar em uma conta existente, os dados atuais deste aparelho serão substituídos pelos dessa conta. " +
      "Se estes dados ainda não estão ligados a um e-mail, eles serão perdidos.",
      { titulo: "Entrar em outra conta", confirmar: "Continuar", cancelar: "Cancelar" }
    );

    if (ok) window.location.href = "entrar.html";
  });

  $("logout-btn").addEventListener("click", async () => {
    await comTempo(garantirSessao(), 6000);

    const resposta = await comTempo(supabaseClient.auth.getUser(), 6000, null);
    const dadosUsuario = resposta && resposta.data;
    const temEmail = Boolean(dadosUsuario && dadosUsuario.user && dadosUsuario.user.email);

    const ok = await confirmar(
      temEmail
        ? "Seus dados continuam guardados na sua conta. Para voltar, toque em “Já tenho conta” na tela inicial e entre com o seu e-mail."
        : "Atenção: sem um e-mail vinculado ao perfil, você não vai conseguir recuperar estes dados depois de sair. Se quiser guardá-los, vincule um e-mail no seu perfil antes.",
      { titulo: "Sair", confirmar: "Sair", cancelar: "Ficar", perigo: !temEmail }
    );

    if (!ok) return;

    const botao = $("logout-btn");
    botao.disabled = true;

    // Nada aqui pode travar a saída: cada etapa tem tempo limite
    if (temEmail) await comTempo(salvarPerfilNaNuvem(), 6000);

    await comTempo(desativarLembretes(), 5000);
    await comTempo(supabaseClient.auth.signOut(), 5000);

    limparDadosLocais();
    iniciarNovoUsuario();

    window.location.replace("welcome.html");
  });

  // EXPORTAR PARA O CALENDÁRIO (.ics com alarme de 10 min)
  function escaparICS(texto) {
    return String(texto || "")
      .replace(/\\/g, "\\\\")
      .replace(/\n/g, "\\n")
      .replace(/,/g, "\\,")
      .replace(/;/g, "\\;");
  }

  $("export-ics").addEventListener("click", async () => {
    await carregarEventosDoSupabase();

    const hojeISO = formatarDataISO(new Date());
    const carimbo = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

    const futuras = events.filter(e =>
      e.date && e.date >= hojeISO && !e.completed &&
      horarioEmMinutos(e.startTime) !== null && horarioEmMinutos(e.endTime) !== null
    );

    if (!futuras.length) {
      avisar("Você ainda não tem tarefas futuras para exportar.", { tipo: "info" });
      return;
    }

    const linhas = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Carpe Diem//PT", "CALSCALE:GREGORIAN"];

    futuras.forEach(e => {
      const dia = e.date.replace(/-/g, "");

      linhas.push(
        "BEGIN:VEVENT",
        `UID:${e.id}@carpediem`,
        `DTSTAMP:${carimbo}`,
        `DTSTART:${dia}T${e.startTime.replace(":", "")}00`,
        `DTEND:${dia}T${e.endTime.replace(":", "")}00`,
        `SUMMARY:${escaparICS(e.title)}`,
        "BEGIN:VALARM",
        "TRIGGER:-PT10M",
        "ACTION:DISPLAY",
        "DESCRIPTION:Hora de estudar",
        "END:VALARM",
        "END:VEVENT"
      );
    });

    linhas.push("END:VCALENDAR");

    const arquivo = new Blob([linhas.join("\r\n")], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(arquivo);

    const a = document.createElement("a");
    a.href = url;
    a.download = "carpe-diem.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

    toast("Arquivo baixado. Abra no seu calendário para importar 💜", "sucesso", 3500);
  });

  const PLANOS_COM_UNIVERSIDADE_FIXA = {
    ita: { universidade: "ITA", ingresso: "Vestibular próprio" },
    fuvest: { universidade: "USP", ingresso: "Vestibular próprio" },
    unicamp: { universidade: "Unicamp", ingresso: "Vestibular próprio" }
  };

  function aplicarPlanoNoPerfil() {
    const chave = exameDoPlano();
    const fixo = PLANOS_COM_UNIVERSIDADE_FIXA[chave];

    if (fixo) {
      if (!perfil.autoIngresso || perfil.universidade !== fixo.universidade || perfil.ingresso !== fixo.ingresso) {
        perfil = { ...perfil, ...fixo, autoIngresso: true };
        gravar(CHAVE_PERFIL, perfil);
      }
    } else if (perfil.autoIngresso) {
      perfil = { ...perfil, universidade: "", ingresso: chave === "enem" ? "ENEM/SISU" : "", autoIngresso: false };
      gravar(CHAVE_PERFIL, perfil);
    } else if (chave === "enem" && !perfil.ingresso) {
      perfil = { ...perfil, ingresso: "ENEM/SISU" };
      gravar(CHAVE_PERFIL, perfil);
    }

    $("campos-ingresso").classList.toggle("hidden", Boolean(fixo));
  }
  // MATÉRIAS PRIORITÁRIAS 

  const MATERIAS_PRIORIZAVEIS = [
    "Matemática", "Física", "Química", "Biologia", "Português", "Literatura",
    "Redação", "Inglês", "História", "Geografia", "Filosofia e Sociologia"
  ];

  function desenharPrioridades() {
    const caixa = $("chips-prioridade");
    const marcadas = new Set(materiasPrioritarias());

    caixa.replaceChildren();

    MATERIAS_PRIORIZAVEIS.forEach(materia => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "chip" + (marcadas.has(materia) ? " ativo" : "");
      chip.textContent = materia;
      chip.setAttribute("aria-pressed", marcadas.has(materia));

      chip.addEventListener("click", () => {
        if (marcadas.has(materia)) marcadas.delete(materia);
        else marcadas.add(materia);

        try {
          localStorage.setItem(CHAVE_MATERIAS_PRIORITARIAS, JSON.stringify([...marcadas]));
        } catch (erro) {
          console.error(erro);
        }

        salvarPerfilNaNuvem();
        desenharPrioridades();
      });

      caixa.appendChild(chip);
    });
  }
  // INÍCIO
  aplicarPlanoNoPerfil();
  desenharPrioridades();
  mostrarPerfil();
  preencherMeta();
  iniciarPainelITA();
  iniciarNotificacoes();
});