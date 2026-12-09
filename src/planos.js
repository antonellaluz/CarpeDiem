const CHAVE_PLANO = "carpeDiem_plano";
const HORIZONTE_DIAS = 84;           
const RENOVAR_QUANDO_FALTAREM = 28; 

const ASSUNTOS = {
    "Matemática": ["Funções", "Geometria Plana", "Probabilidade", "Matrizes", "Análise Combinatória", "Geometria Espacial", "Números Complexos", "Polinômios", "Geometria Analítica", "Trigonometria"],
    "Física": ["Cinemática", "Dinâmica", "Termologia", "Óptica", "Eletricidade", "Ondulatória", "Gravitação", "Hidrostática", "Física Moderna"],
    "Química": ["Estequiometria", "Termoquímica", "Eletroquímica", "Química Orgânica", "Soluções", "Equilíbrio Químico", "Cinética Química"],
    "Biologia": ["Citologia", "Genética", "Ecologia", "Fisiologia Humana", "Evolução"],
    "Português": ["Crase", "Análise Sintática", "Figuras de Linguagem", "Interpretação de Texto"],
    "Linguagens": ["Interpretação de Texto", "Gêneros Textuais", "Variação Linguística", "Artes e Cultura"],
    "Literatura": ["Romantismo", "Realismo", "Modernismo", "Leituras obrigatórias"],
    "História": ["Brasil República", "Idade Moderna", "Era Vargas", "Guerra Fria"],
    "Geografia": ["Geopolítica", "Climatologia", "Urbanização", "Meio Ambiente"],
    "Filosofia e Sociologia": ["Ética e Cidadania", "Cultura e Sociedade", "Pensadores clássicos"],
    "Redação": ["Estrutura dissertativa", "Repertório sociocultural", "Proposta de intervenção"],
    "Inglês": ["Interpretação de textos", "Vocabulário", "Gramática"],
    "Interdisciplinar": ["Questões integradas", "Interpretação de gráficos e textos"]
};

const ASSUNTOS_POR_PLANO = {
    ita: {
        "Matemática": [
            "Conjuntos, conjuntos numéricos, indução e gavetas",
            "Números complexos",
            "Progressões aritméticas e geométricas",
            "Funções (composta, inversa, modular, exponencial e logaritmo)",
            "Polinômios",
            "Equações algébricas",
            "Combinatória e probabilidade",
            "Matrizes, determinantes e sistemas lineares",
            "Trigonometria",
            "Geometria analítica (inclui elipse, hipérbole e parábola)",
            "Geometria plana",
            "Geometria espacial"
        ],
        "Física": [
            "Medidas físicas, análise dimensional e vetores",
            "Cinemática (escalar e vetorial)",
            "Estática: forças, momento e equilíbrio",
            "Dinâmica, impulso e quantidade de movimento",
            "Trabalho e energia",
            "Gravitação universal",
            "Movimento harmônico simples e pêndulo",
            "Fluidos: hidrostática e Bernoulli",
            "Termologia e termodinâmica",
            "Ondas e acústica",
            "Óptica geométrica",
            "Óptica ondulatória: interferência, difração e polarização",
            "Eletrostática e capacitores",
            "Eletrodinâmica: corrente, resistência e circuitos",
            "Magnetismo",
            "Indução eletromagnética",
            "Física moderna e relatividade restrita"
        ],
        "Química": [
            "Matéria, misturas e métodos de separação",
            "Elementos, tabela periódica e substâncias",
            "Átomos, modelos atômicos e radioatividade",
            "Mol, leis dos gases e estequiometria",
            "Ligações químicas e forças intermoleculares",
            "Soluções e propriedades coligativas",
            "Equilíbrio químico",
            "Termoquímica (entalpia, entropia e energia livre)",
            "Cinética química",
            "Ácidos, bases, sais e óxidos",
            "Eletroquímica",
            "Química orgânica e isomeria",
            "Bioquímica",
            "Polímeros",
            "Química ambiental"
        ],
        "Português": [
            "Morfologia e formação de palavras",
            "Sintaxe: período simples e composto",
            "Pontuação, concordância, regência e crase",
            "Semântica e intertextualidade",
            "Estilística: figuras de linguagem",
            "Leitura e interpretação: gêneros e variedades linguísticas",
            "Literatura brasileira: do Barroco às tendências contemporâneas",
            "Literatura portuguesa: do Trovadorismo ao contemporâneo"
        ],
        "Inglês": [
            "Compreensão global de textos",
            "Inferência e vocabulário em contexto",
            "Estruturas gramaticais essenciais",
            "Expressões idiomáticas, frases isoladas e tiras"
        ],
        "Redação": [
            "Dissertativo-argumentativo com título",
            "Os 5 critérios: tema, tipo de texto, coerência, coesão e norma padrão",
            "Repertório e atualidades (fugir de fórmulas prontas)"
        ],
        "Interdisciplinar": [
            "Provas anteriores do ITA: 1ª fase (múltipla escolha)",
            "Provas anteriores do ITA: 2ª fase (dissertativas)"
        ],
            enem: {
        "Matemática": [
            "Operações numéricas, razões, proporções, porcentagem e juros",
            "Grandezas, sequências, progressões e princípios de contagem",
            "Geometria plana: figuras, áreas, Tales, semelhança e relações métricas",
            "Geometria espacial: volumes, escalas e unidades de medida",
            "Trigonometria do ângulo agudo e ciclo trigonométrico",
            "Estatística: gráficos, média, moda, mediana e variância",
            "Probabilidade",
            "Funções do 1º e 2º graus",
            "Funções exponenciais, logarítmicas, racionais e polinomiais",
            "Equações, inequações e sistemas",
            "Plano cartesiano: retas e circunferências"
        ],
        "Física": [
            "Ordem de grandeza, notação científica, gráficos e vetores",
            "Movimento, inércia e Leis de Newton",
            "Energia, trabalho e potência",
            "Mecânica e funcionamento do Universo (gravitação)",
            "Fenômenos elétricos e magnéticos",
            "Oscilações, ondas, óptica e radiação",
            "Calor e fenômenos térmicos"
        ],
        "Química": [
            "Transformações químicas",
            "Representação das transformações químicas",
            "Materiais, suas propriedades e usos",
            "Água",
            "Transformações químicas e energia",
            "Dinâmica das transformações químicas",
            "Transformação química e equilíbrio",
            "Compostos de carbono",
            "Química, tecnologia, sociedade e meio ambiente",
            "Energias químicas no cotidiano"
        ],
        "Biologia": [
            "Moléculas, células e tecidos",
            "Hereditariedade e diversidade da vida",
            "Identidade dos seres vivos",
            "Ecologia e ciências ambientais",
            "Origem e evolução da vida",
            "Qualidade de vida das populações humanas"
        ],
        "Linguagens": [
            "Estudo do texto: sequências discursivas e gêneros textuais",
            "Texto argumentativo, seus gêneros e recursos linguísticos",
            "Aspectos linguísticos: norma culta e variação linguística",
            "Texto literário e processo social",
            "Gêneros digitais e tecnologias da comunicação",
            "Artes: produção e recepção de textos artísticos",
            "Práticas corporais e linguagem corporal"
        ],
        "História": [
            "Cultura material e imaterial; patrimônio e diversidade cultural",
            "Conquista da América, escravidão e resistência indígena e africana",
            "Povos africanos e indígenas na formação do Brasil",
            "Cidadania e democracia: da Antiguidade ao Estado moderno",
            "Revoluções sociais e políticas na Europa Moderna",
            "Independência das colônias da América e Brasil Imperial",
            "Pensamento liberal e seus críticos (séculos XIX e XX)",
            "Imperialismo, Guerras Mundiais e Guerra Fria",
            "Revoluções do século XX: Bolchevique, Chinesa e Cubana",
            "Totalitarismos e ditaduras: Estado Novo e América Latina",
            "Mundo pós-Guerra Fria e organismos multilaterais",
            "Direitos civis, humanos, políticos e sociais; ações afirmativas",
            "Formas de organização da produção: escravismo ao capitalismo",
            "Economia agroexportadora brasileira: açúcar, mineração, café e borracha",
            "Revolução Industrial, fordismo e toyotismo",
            "Industrialização brasileira e transformações trabalhistas",
            "Migração e imigração no Brasil (séculos XIX e XX)",
            "Globalização e novas tecnologias de telecomunicação"
        ],
        "Geografia": [
            "Formação territorial brasileira e regiões",
            "Vida urbana: redes, pobreza e segregação espacial",
            "Espaços agrários, agronegócio e lutas no campo",
            "Relação sociedade-natureza e apropriação de recursos naturais",
            "Recursos minerais, energéticos e hídricos; bacias hidrográficas",
            "Questões ambientais contemporâneas e sustentabilidade",
            "Estrutura da Terra, solo e relevo",
            "Atmosfera, classificação climática e climas do Brasil",
            "Domínios de vegetação no Brasil e no mundo",
            "Cartografia: projeções, leitura de mapas e geotecnologias"
        ],
        "Filosofia e Sociologia": [
            "Cidadania, democracia e direitos",
            "Pensamento político e ação do Estado",
            "Movimentos sociais e luta por direitos",
            "Diversidade cultural, identidade e vida em sociedade",
            "Trabalho e estruturas produtivas: capitalismo e socialismo"
        ],
        "Interdisciplinar": [
            "Provas anteriores do Enem: Linguagens e Humanas (1º dia)",
            "Provas anteriores do Enem: Natureza e Matemática (2º dia)"
        ]
    },
    fuvest: {
        "Matemática": [
            "Números, razões, proporções e porcentagem",
            "Matemática financeira: juros simples e compostos",
            "Notação científica, medidas e algarismos significativos",
            "Sequências: progressões aritméticas e geométricas",
            "Funções afim e quadrática",
            "Funções racionais, modulares e definidas por partes",
            "Composição e inversa de funções",
            "Potenciação, exponencial e logaritmo",
            "Polinômios e divisão euclidiana",
            "Trigonometria: ciclo, funções e identidades",
            "Geometria plana: áreas, semelhança e relações métricas",
            "Geometria espacial: poliedros, corpos redondos e volumes",
            "Plano cartesiano: retas e circunferências",
            "Sistemas lineares (até 3 equações)",
            "Contagem e probabilidade",
            "Estatística descritiva: média, mediana, moda e dispersão"
        ],
        "Português": [
            "Gêneros e relação entre textos e discursos",
            "Coesão, coerência e operadores lógico-discursivos",
            "Intertextualidade, paráfrase e paródia",
            "Funções da linguagem e figuras de linguagem",
            "Modalização, impessoalização e posição de enunciação",
            "Sintaxe e morfossintaxe: coordenação e subordinação",
            "Norma culta: ortografia, pontuação e concordância",
            "Variação linguística e preconceito linguístico",
            "Argumentação, persuasão e divulgação científica",
            "Textos noticiosos e publicitários: parcialidade e fontes"
        ],
        "Literatura": [
            "Classicismo, Barroco e Arcadismo",
            "Romantismo e Realismo",
            "Simbolismo, Parnasianismo e Pré-Modernismo",
            "Modernismo",
            "Literatura portuguesa e brasileira: constituição ao longo do tempo",
            "Relações intertextuais entre obras e autores",
            "Identidade de grupos e regiões nas obras literárias",
            "Gêneros literários: crônica, romance, conto e poesia"
        ],
        "Leituras obrigatórias": [
            "Obras da lista de leitura obrigatória da Fuvest (títulos no Guia do Vestibular)"
        ],
        "Física": [
            "Cinemática e grandezas vetoriais",
            "Leis de Newton e dinâmica",
            "Trabalho, energia e conservação",
            "Impulso, momento linear e colisões",
            "Gravitação: leis de Newton e Kepler",
            "Termometria, calorimetria e dilatação térmica",
            "Termodinâmica, ciclos e motores a combustão",
            "Movimento harmônico, ondas e som",
            "Óptica, ondas eletromagnéticas e espectroscopia",
            "Eletrostática, eletrodinâmica e circuitos",
            "Magnetismo e geração de energia elétrica",
            "Física moderna: quantização, efeito fotoelétrico e radioatividade",
            "Semicondutores, transistores e circuitos integrados",
            "Cosmologia e evolução estelar",
            "Matriz energética, energia solar e aquecimento global"
        ],
        "Química": [
            "Leis ponderais, mol e massa molar",
            "Modelos atômicos e tabela periódica",
            "Ligações químicas, polaridade e forças intermoleculares",
            "Estados físicos, gases e separação de misturas",
            "Soluções, concentração e propriedades coligativas",
            "Ácidos, bases, sais e pH",
            "Termoquímica: entalpia e energia de ligação",
            "Equilíbrio químico",
            "Química orgânica e isomeria",
            "Polímeros e petroquímica",
            "Combustão, oxidação e energia dos alimentos",
            "Ciclos ambientais, poluição e chuva ácida",
            "Tratamento de água e parâmetros de qualidade",
            "Indústria química, resíduos e impactos"
        ],
        "Biologia": [
            "Células: organização, organelas e interação com o meio",
            "Metabolismo energético: fotossíntese, respiração e fermentação",
            "Mitose, meiose e segregação cromossômica",
            "DNA, código genético e síntese de proteínas",
            "Genética: tipos de herança, gene e alelo",
            "Manipulação do DNA e biotecnologia",
            "Evolução: teoria sintética, especiação e evidências",
            "Filogenia e evolução humana",
            "Adaptações de plantas e animais",
            "Ecologia: cadeias, teias e ecossistemas",
            "Mudanças climáticas, desmatamento e erosão",
            "Fisiologia humana integrada e nutrição",
            "Sexualidade, hormônios e prevenção de ISTs",
            "Sistema nervoso",
            "Doenças infecciosas, parasitas e vacinas",
            "Saneamento básico e saúde"
        ],
        "História": [
            "Memória, cultura, identidade e patrimônio",
            "Iluminismo, imperialismo e discurso civilizatório",
            "Do capitalismo industrial ao imperialismo",
            "Revoluções Mexicana e Russa e a Primeira Guerra Mundial",
            "Lutas democráticas e democracia nas Américas",
            "Migrações, xenofobia e conflitos",
            "Estados nacionais e organismos internacionais",
            "Dominação e resistência de indígenas e afrodescendentes",
            "Diáspora africana e a América Latina",
            "Cidadania e democracia: Antiguidade, Medievo e Idade Moderna",
            "Declaração Universal dos Direitos Humanos",
            "Trabalho: modos de produção, direitos e pensamento econômico",
            "Desenvolvimento econômico, meio ambiente e acordos internacionais",
            "Patriarcalismo, coronelismo, clientelismo e populismo",
            "Doutrinas políticas: liberalismo, socialismo e fascismo",
            "Blocos de poder, Guerra Fria e organismos internacionais",
            "Violência institucional e autoritarismo",
            "Revoluções na ciência"
        ],
        "Geografia": [
            "Espaço, sociedade, natureza e trabalho",
            "Sociedades tradicionais e urbano-industriais",
            "Cartografia e geotecnologias",
            "Paisagem: espaço urbano e rural",
            "Migrações e circulação de mercadorias",
            "Geopolítica, fronteira e território",
            "Desigualdade territorial e indicadores socioeconômicos",
            "Mudanças climáticas, riscos e desastres",
            "Consumo e impactos socioambientais",
            "Segregação socioespacial e direitos humanos",
            "Resíduos sólidos e sustentabilidade",
            "Agronegócio e gestão dos recursos naturais",
            "Industrialização e meio ambiente",
            "Meio técnico-científico-informacional e redes globais",
            "Terras indígenas e quilombolas",
            "América Latina e organismos internacionais",
            "População brasileira"
        ],
        "Inglês": [
            "Compreensão geral e específica de textos",
            "Cognatos, falsos cognatos e formação de palavras",
            "Sinonímia, antonímia e polissemia",
            "Phrasal verbs e expressões idiomáticas",
            "Figuras de linguagem: metáfora, ironia, hipérbole e pun",
            "Tempos verbais e advérbios",
            "Verbos modais e expressões modalizadoras",
            "Pronomes, comparativos e superlativos",
            "Textos verbo-visuais: quadrinhos e tirinhas",
            "Fato e opinião; fake e fact",
            "Variação linguística e inglês como língua franca"
        ],
        "Redação": [
            "Relação entre textos verbais e multissemióticos",
            "Língua nos meios digitais e em obras de literatura",
            "Normas dos textos científicos",
            "Argumentação e princípios retóricos (comoção, instrução e deleite)",
            "Mais de um gênero textual, além da dissertação"
        ],
        "Interdisciplinar": [
            "Provas anteriores da Fuvest: 1ª fase (90 questões)",
            "Provas anteriores da Fuvest: 2ª fase (discursivas)"
        ]
    },
    unicamp: {
        "Matemática": [
            "Conjuntos numéricos, PA/PG, porcentagem e juros",
            "Funções e gráficos",
            "Polinômios e equações polinomiais",
            "Contagem e probabilidade",
            "Sistemas lineares",
            "Geometria plana",
            "Geometria espacial",
            "Trigonometria",
            "Geometria analítica",
            "Logaritmos e exponenciais"
        ],
        "Português": [
            "O texto e seu funcionamento: gêneros, coesão e texto não verbal",
            "Processos de significação: relações lógico-discursivas e intertextualidade",
            "Funcionamento social da língua: variação, norma culta e registros",
            "Sintaxe: coordenação e subordinação",
            "Morfologia e formação de palavras",
            "Fonologia: efeitos de sentido e relação entre oralidade e escrita"
        ],
        "Literatura": [
            "Prosa: narrador, personagem, tempo, espaço e enredo",
            "Poesia: verso, estrofe, metro, ritmo e sonoridade",
            "Teatro: ato, cena, diálogo, rubrica e conflito",
            "Literatura, vida social, moral e política"
        ],
        "Leituras obrigatórias": [
            "Memórias Póstumas de Brás Cubas (Machado de Assis)",
            "Vida e morte de M. J. Gonzaga de Sá (Lima Barreto)",
            "Olhos d'água (Conceição Evaristo)",
            "No seu pescoço (Chimamanda Ngozi Adichie)",
            "Os funerais da Mamãe Grande (Gabriel García Márquez)",
            "Morangos mofados: 6 contos (Caio Fernando Abreu)",
            "Prosas seguidas de odes mínimas (José Paulo Paes)",
            "Canções escolhidas (Paulo César Pinheiro)",
            "A vida não é útil (Ailton Krenak)"
        ],
        "Redação": [
            "Escolher e executar uma entre duas propostas",
            "Consistência argumentativa e clareza de exposição",
            "Gêneros e recursos adequados ao leitor e à situação"
        ],
        "Física": [
            "Grandezas físicas, vetores e gráficos",
            "Cinemática, Leis de Newton e atrito",
            "Torque, equilíbrio e gravitação",
            "Momento linear, trabalho, energia e potência",
            "Hidrostática",
            "Astronomia: Terra, Sol, sistema solar e estrelas",
            "Termodinâmica: calor, gases perfeitos e transições de fase",
            "Ondas mecânicas e sonoras",
            "Óptica geométrica e instrumentos ópticos",
            "Óptica ondulatória: polarização, interferência e difração",
            "Eletricidade: campos, potencial, corrente e circuitos",
            "Capacitores e Leis de Kirchhoff",
            "Magnetismo e indução eletromagnética"
        ],
        "Química": [
            "Substâncias, misturas e purificação",
            "Mol, massa molar e quantidade de substância",
            "Gases ideais e misturas gasosas",
            "Soluções, concentração e coloides",
            "Modelos atômicos, distribuição eletrônica e periodicidade",
            "Radioatividade e cinética de decaimento",
            "Ligações químicas, polaridade e interações intermoleculares",
            "Estequiometria e reações químicas",
            "Cinética química: velocidade, colisões e catalisador",
            "Termoquímica: entalpia, Lei de Hess e energia de ligação",
            "Equilíbrio químico e Princípio de Le Chatelier",
            "Ácidos e bases, hidrólise, solubilidade e pH",
            "Eletroquímica: pilhas, eletrólise e Leis de Faraday",
            "Química orgânica: funções, nomenclatura e isomeria",
            "Bioquímica e polímeros",
            "Recursos naturais, atmosfera e meio ambiente"
        ],
        "Biologia": [
            "Componentes bioquímicos e estrutura celular",
            "Organelas, ciclo celular, mitose e meiose",
            "DNA, RNA e síntese de proteínas",
            "Genética mendeliana e doenças genéticas",
            "Biotecnologia e manipulação do DNA",
            "Origem da vida, seleção natural e especiação",
            "Ecossistemas, populações e interações ecológicas",
            "Problemas ambientais e conservação",
            "Classificação; vírus, bactérias, protistas e fungos",
            "Biologia das plantas e algas",
            "Biologia dos animais",
            "Saúde: células, órgãos e sistemas humanos",
            "Reprodução humana e infecções sexualmente transmissíveis",
            "Saneamento, microrganismos e vetores de doenças"
        ],
        "História": [
            "Antiguidade clássica: Grécia e Roma",
            "Medievo e crise do feudalismo",
            "Renascimento, Reformas e Estado moderno",
            "Expansão marítima e conquista da América",
            "Indígenas e africanos: resistência e identidades",
            "Iluminismo, Antigo Regime e revoluções atlânticas",
            "Independências e Estados nacionais nas Américas",
            "Revoluções industriais e mundo do trabalho",
            "África e o imperialismo europeu",
            "Brasil no século XIX: da corte à República; escravidão e abolição",
            "A República no Brasil até 1964",
            "Revoluções do século XX: México, Rússia, China e Cuba",
            "Crise de 1929, fascismos e guerras mundiais",
            "Descolonização da África e da Ásia",
            "Ditadura civil-militar (1964-1985) e Brasil após 1985",
            "Ditaduras e redemocratizações na América Latina",
            "Mundo pós-Guerra Fria e globalização",
            "Movimentos sociais no século XXI"
        ],
        "Geografia": [
            "Conceitos: espaço, território, paisagem e região",
            "Cartografia: coordenadas, projeções, escalas e geotecnologias",
            "Relevo, tectônica e solos",
            "Atmosfera, clima e climas do Brasil",
            "Hidrografia, oceanos e recursos hídricos",
            "Biomas, domínios morfoclimáticos e unidades de conservação",
            "Riscos ambientais e mudanças climáticas",
            "Geopolítica e regionalização do espaço mundial",
            "População, urbanização e cidades globais",
            "Circuitos da produção e comércio mundial",
            "Redes, informação e trabalho na globalização",
            "Formação territorial do Brasil",
            "Industrialização, agropecuária e questão agrária no Brasil",
            "Energia, transportes e logística no Brasil",
            "Urbanização brasileira, metropolização e segregação"
        ],
        "Filosofia e Sociologia": [
            "Ética: virtude, dever, autonomia e moral",
            "Política: democracia, liberalismo e Estado",
            "Indivíduo, grupos sociais, cultura e poder",
            "Trabalho, renda e transformações tecnológicas",
            "Sociedade, natureza e conflitos socioambientais",
            "Direitos, representação política, violência e autoritarismo"
        ],
        "Inglês": [
            "Ideia principal, argumentos e contra-argumentos",
            "Subentendidos, ironia e jogos de palavras",
            "Textos verbais, verbo-visuais e multimodais",
            "Inferência de vocabulário pelo contexto",
            "Diversidade linguística e aspectos culturais",
            "Respostas escritas relacionando conhecimentos de diferentes áreas"
        ],
        "Interdisciplinar": [
            "Questões interdisciplinares de Língua Inglesa",
            "Questões interdisciplinares de Ciências da Natureza",
            "Questões interdisciplinares de Ciências Humanas",
            "Provas comentadas anteriores da Unicamp"
        ]
    },
    }
};

const COR_MATERIA = {
    "Matemática": "#60a5fa", "Física": "#a78bfa", "Química": "#4ade80", "Biologia": "#86efac",
    "Português": "#c795b5", "Linguagens": "#c795b5", "Literatura": "#d8a7cf", "História": "#fcd34d",
    "Geografia": "#fdba74", "Filosofia e Sociologia": "#fde047", "Redação": "#f87171",
    "Inglês": "#7dd3fc", "Interdisciplinar": "#a5b4fc"
};

const PLANOS = {
        enem: {
        nome: "ENEM",
        icone: "fa-pen-to-square",
        descricao: "4 áreas (Linguagens, Humanas, Natureza e Matemática, 45 questões cada) e redação. Conteúdo da Matriz de Referência do Inep.",
        ciclo: ["Matemática", "Redação", "Biologia", "Linguagens", "História", "Física", "Química", "Geografia", "Matemática", "Filosofia e Sociologia"],
        sabado: [
            { materia: "Redação", titulo: "Redação (prática)" },
            { materia: "Matemática", titulo: "Estudar Matemática" },
            { materia: "Interdisciplinar", titulo: "Questões de provas anteriores", categoria: "QUESTOES" }
        ]
    },
    fuvest: {
        nome: "Fuvest (USP)",
        icone: "fa-graduation-cap",
        descricao: "1ª fase com 90 questões de todas as áreas e 2ª fase discursiva (Português com Redação e disciplinas da carreira). Programa do edital, com temas atuais e leitura obrigatória.",
        ciclo: ["Matemática", "Português", "Física", "Literatura", "Química", "História", "Biologia", "Geografia", "Matemática", "Inglês"],
        sabado: [
            { materia: "Literatura", titulo: "Leituras obrigatórias", listaAssuntos: "Leituras obrigatórias" },
            { materia: "Redação", titulo: "Redação (prática)" },
            { materia: "Interdisciplinar", titulo: "Questões de provas anteriores", categoria: "QUESTOES" }
        ]
    },
    unicamp: {
        nome: "Unicamp",
        icone: "fa-flask",
        descricao: "1ª fase com 72 questões e 2ª fase discursiva (Redação, Português e Literaturas, Interdisciplinar e provas da área). Inclui a lista de obras de 2027.",
        ciclo: ["Matemática", "Português", "Biologia", "Química", "Física", "História", "Geografia", "Matemática", "Inglês", "Literatura", "Filosofia e Sociologia"],
        sabado: [
            { materia: "Redação", titulo: "Redação (prática)" },
            { materia: "Literatura", titulo: "Leituras obrigatórias", listaAssuntos: "Leituras obrigatórias" },
            { materia: "Interdisciplinar", titulo: "Questões de provas anteriores", categoria: "QUESTOES" }
        ]
    },
    ita: {
        nome: "ITA",
        icone: "fa-rocket",
        descricao: "Só o que o edital cobra: Matemática, Física e Química em profundidade, Português com redação e Inglês.",
        ciclo: ["Matemática", "Física", "Química", "Português", "Física", "Química", "Matemática", "Inglês", "Química", "Física", "Português"],
        sabado: [
            { materia: "Redação", titulo: "Redação (prática)" },
            { materia: "Interdisciplinar", titulo: "Questões de provas anteriores", categoria: "QUESTOES" },
            { materia: "Matemática", titulo: "Estudar Matemática" }
        ]
    },
    outro: {
        nome: "Outro vestibular",
        icone: "fa-book-open",
        descricao: "Plano equilibrado entre todas as matérias, para ajustar depois.",
        ciclo: ["Matemática", "Português", "Biologia", "História", "Física", "Redação", "Química", "Geografia", "Literatura", "Inglês"],
        sabado: [
            { materia: "Redação", titulo: "Redação (prática)" },
            { materia: "Matemática", titulo: "Estudar Matemática" },
            { materia: "Interdisciplinar", titulo: "Questões de provas anteriores", categoria: "QUESTOES" }
        ]
    }
};

const MODELOS_SEMANA = {
    manha:    [["14:00", "15:30"], ["16:00", "17:30"]],
    tarde:    [["08:00", "09:30"], ["10:00", "11:30"]],
    noite:    [["08:00", "09:30"], ["10:00", "11:30"], ["14:00", "15:30"]],
    integral: [["19:00", "20:30"]],
    misto:    [["08:00", "09:30"]]
};

const MODELO_SABADO = [["08:00", "09:30"], ["10:00", "11:30"], ["14:00", "15:30"]];

const TITULOS_FIXOS_DO_PLANO = ["Redação (prática)", "Leituras obrigatórias", "Questões de provas anteriores"];

function lerPlano() {
    try {
        const p = JSON.parse(localStorage.getItem(CHAVE_PLANO));
        return p && PLANOS[p.chave] ? p : null;
    } catch (erro) {
        return null;
    }
}

function salvarPlano(plano) {
    try {
        localStorage.setItem(CHAVE_PLANO, JSON.stringify(plano));
    } catch (erro) {
        console.error("Não foi possível salvar o plano:", erro);
    }
}

function novoEstadoPlano(chave) {
    return { chave, geradoAte: null, passo: 0, cont: {}, ids: [] };
}

function proximoAssunto(plano, materia) {
    const lista = (ASSUNTOS_POR_PLANO[plano.chave] && ASSUNTOS_POR_PLANO[plano.chave][materia]) || ASSUNTOS[materia] || [];
    if (!lista.length) return null;

    const n = plano.cont[materia] || 0;
    plano.cont[materia] = n + 1;

    return lista[n % lista.length];
}

function gerarEventosDoPlano(plano, deISO, ateISO, existentes) {
    const modelo = PLANOS[plano.chave];
    const periodo = periodoEscolar() || "manha";
    const novos = [];

    for (let d = parseDataISO(deISO); formatarDataISO(d) <= ateISO; d = addDias(d, 1)) {
        const dia = d.getDay();

        if (dia === 0) continue;  

        const horarios = dia === 6 ? MODELO_SABADO : (MODELOS_SEMANA[periodo] || MODELOS_SEMANA.manha);

        horarios.forEach(([inicio, fim], k) => {

            if (ehFeriado(d) && horarioEmMinutos(fim) > FIM_DA_MANHA) return;

            let materia, titulo, categoria = "ESTUDO", assuntoFixo = null, listaAssuntos = null;

            if (dia === 6) {
                const s = modelo.sabado[k % modelo.sabado.length];
                materia = s.materia;
                titulo = s.titulo;
                categoria = s.categoria || "ESTUDO";
                assuntoFixo = s.assunto || null;
                listaAssuntos = s.listaAssuntos || null;
            } else {
                materia = modelo.ciclo[plano.passo % modelo.ciclo.length];
                titulo = "Estudar " + materia;
            }

            const tarefa = {
                id: novoId(),
                title: titulo,
                startTime: inicio,
                endTime: fim,
                color: COR_MATERIA[materia] || "#c795b5",
                category: categoria,
                day: dia,
                date: formatarDataISO(d),
                completed: false,
                fixed: false,
                subject: materia,
                topic: assuntoFixo
            };

            const inicioMin = horarioEmMinutos(inicio);
            const cheio = horarioEmMinutos(fim) - inicioMin;
            const tentativas = [cheio, 60, 45, 30].filter((m, i, a) => m <= cheio && a.indexOf(m) === i);

            for (const dur of tentativas) {
                tarefa.endTime = minutosEmHorario(inicioMin + dur);

                if (validarTarefa([...existentes, ...novos], tarefa).ok) {
                    tarefa.topic = assuntoFixo || proximoAssunto(plano, listaAssuntos || materia);
                    novos.push(tarefa);
                    if (dia !== 6) plano.passo++;
                    break;
                }
            }
        });
    }

    return novos;
}
async function garantirPlano() {
    const plano = lerPlano();

    if (!plano) return 0;

    const hoje = new Date();
    const hojeISO = formatarDataISO(hoje);

    const limiteRenovar = formatarDataISO(addDias(hoje, RENOVAR_QUANDO_FALTAREM));
    if (plano.geradoAte && plano.geradoAte >= limiteRenovar) return 0;

    const de = plano.geradoAte && plano.geradoAte >= hojeISO
        ? formatarDataISO(addDias(parseDataISO(plano.geradoAte), 1))
        : formatarDataISO(addDias(hoje, 1));

    const ate = formatarDataISO(addDias(hoje, HORIZONTE_DIAS));

    const novos = gerarEventosDoPlano(plano, de, ate, events);

    if (novos.length) {
        events.push(...novos);

        const salvou = await salvarEventosNoSupabase(events);

        if (!salvou) {
            events = events.filter(e => !novos.includes(e));
            return 0;
        }

        plano.ids = (plano.ids || []).concat(novos.map(e => e.id));
    }

    plano.geradoAte = ate;
    salvarPlano(plano);

    if (typeof salvarPerfilNaNuvem === "function") await salvarPerfilNaNuvem();

    return novos.length;
}

function blocosRemoviveisDoPlano(antigo, eventos) {
    const hojeISO = formatarDataISO(new Date());
    const ids = new Set(antigo.ids || []);

    return eventos.filter(e => {
        if (!e.date || e.date <= hojeISO || e.completed || e.fixed) return false;

        if (ids.has(e.id)) return true;

        if (ids.size) return false;

        return Boolean(
            e.subject &&
            ASSUNTOS[e.subject] &&
            ehEstudo(e) &&
            (String(e.title).startsWith("Estudar ") || TITULOS_FIXOS_DO_PLANO.includes(e.title))
        );
    });
}

async function escolherPlano(chave) {
    if (!PLANOS[chave]) return false;

    ultimoErroSupabase = "";

    await carregarEventosDoSupabase();

    if (ultimoErroSupabase) return false;

    const antigo = lerPlano();
    const removidos = antigo ? blocosRemoviveisDoPlano(antigo, events) : [];

    // 1) Limpa o plano anterior (se não conseguir, não mexe em nada)
    if (removidos.length) {
        const apagou = await excluirEventosNoSupabase(removidos.map(e => e.id));

        if (!apagou) return false;

        events = events.filter(e => !removidos.includes(e));
    }

    // 2) Gera o plano novo
    salvarPlano(novoEstadoPlano(chave));

    const criados = await garantirPlano();

    if (criados > 0) return criados;

    // 3) Não deu certo: guarda o motivo e devolve o plano anterior
    const motivo = ultimoErroSupabase || "Não encontrei horários livres para esse plano com a sua rotina.";

    if (antigo) salvarPlano(antigo);
    else localStorage.removeItem(CHAVE_PLANO);

    if (removidos.length) {
        events.push(...removidos);
        await salvarEventosNoSupabase(removidos);
    }

    ultimoErroSupabase = motivo;

    return false;
}

// Qual plano está em uso (ou null)
function planoAtual() {
    const p = lerPlano();
    return p ? { chave: p.chave, ...PLANOS[p.chave] } : null;
}

async function pararPlano() {
    ultimoErroSupabase = "";

    await carregarEventosDoSupabase();

    if (ultimoErroSupabase) return { ok: false, removidos: 0 };

    const antigo = lerPlano();

    if (!antigo) return { ok: true, removidos: 0 };

    const removidos = blocosRemoviveisDoPlano(antigo, events);

    if (removidos.length) {
        const apagou = await excluirEventosNoSupabase(removidos.map(e => e.id));

        if (!apagou) return { ok: false, removidos: 0 };

        events = events.filter(e => !removidos.includes(e));
    }

    try {
        localStorage.removeItem(CHAVE_PLANO);
    } catch (erro) {
        console.error(erro);
    }

    if (typeof salvarPerfilNaNuvem === "function") await salvarPerfilNaNuvem();

    return { ok: true, removidos: removidos.length };
}
