// Matérias organizadas por área do ENEM / vestibulares
const areasMaterias = {
    "Linguagens": {
        "Português": [
            "Crase", "Análise Sintática", "Concordância Verbal e Nominal", "Regência Verbal e Nominal",
            "Pontuação", "Semântica e Figuras de Linguagem", "Funções da Linguagem",
            "Variação Linguística", "Morfologia e Classes de Palavras"
        ],
        "Literatura": [
            "Trovadorismo e Humanismo", "Classicismo", "Barroco", "Arcadismo", "Romantismo",
            "Realismo e Naturalismo", "Parnasianismo e Simbolismo", "Pré-Modernismo",
            "Modernismo (1ª, 2ª e 3ª fases)", "Literatura Contemporânea", "Literatura Africana de Língua Portuguesa"
        ],
        "Interpretação de Texto e Gêneros Textuais": [
            "Tipologia Textual", "Gêneros Textuais", "Interpretação de Texto",
            "Intertextualidade", "Coesão e Coerência", "Texto Verbal e Não Verbal"
        ],
        "Inglês": [
            "Interpretação de Texto", "Verb Tenses", "Vocabulário", "Conectivos",
            "Phrasal Verbs", "Pronomes e Preposições"
        ],
        "Espanhol": [
            "Interpretação de Texto", "Falsos Cognatos", "Heterossemânticos",
            "Verbos e Tempos Verbais", "Pronomes", "Vocabulário"
        ],
        "Artes": [
            "Artes Visuais", "Movimentos Artísticos", "Música", "Teatro e Dança",
            "Cultura Popular Brasileira", "Arte Contemporânea"
        ],
        "Educação Física": [
            "Cultura Corporal", "Esportes e Jogos", "Saúde e Qualidade de Vida",
            "Ginástica e Dança", "Lutas"
        ],
        "Tecnologias da Informação": [
            "Linguagens Digitais", "Redes Sociais e Mídias", "Cultura Digital"
        ]
    },
    "Ciências Humanas": {
        "História": [
            "História Antiga", "Idade Média", "Idade Moderna", "Brasil Colônia", "Brasil Império",
            "República Velha", "Era Vargas", "Ditadura Militar e Redemocratização",
            "Revolução Industrial", "Revolução Francesa e Iluminismo", "Imperialismo",
            "Primeira Guerra Mundial", "Segunda Guerra Mundial", "Guerra Fria",
            "História da África e Cultura Indígena", "História Contemporânea"
        ],
        "Geografia": [
            "Cartografia", "Geomorfologia e Relevo", "Climatologia", "Hidrografia",
            "Biomas e Domínios Morfoclimáticos", "Questões Ambientais", "Urbanização",
            "Demografia", "Agropecuária", "Industrialização", "Geopolítica e Globalização",
            "Fontes de Energia", "Regionalização do Brasil"
        ],
        "Filosofia": [
            "Pré-Socráticos", "Sócrates, Platão e Aristóteles", "Filosofia Medieval",
            "Racionalismo e Empirismo", "Iluminismo", "Ética e Moral", "Filosofia Política",
            "Existencialismo", "Filosofia Contemporânea", "Teoria do Conhecimento"
        ],
        "Sociologia": [
            "Clássicos (Durkheim, Weber e Marx)", "Cultura e Identidade", "Desigualdade Social",
            "Trabalho e Capitalismo", "Movimentos Sociais", "Cidadania e Direitos Humanos",
            "Poder, Estado e Política", "Indústria Cultural e Meios de Comunicação"
        ],
        "Atualidades": [
            "Política Nacional", "Política Internacional", "Meio Ambiente", "Economia",
            "Tecnologia e Sociedade", "Direitos Humanos"
        ]
    },
    "Ciências da Natureza": {
        "Física": [
            "Cinemática", "Dinâmica", "Estática", "Trabalho, Energia e Potência", "Gravitação",
            "Hidrostática", "Termologia", "Termodinâmica", "Óptica", "Ondulatória",
            "Eletrostática", "Eletrodinâmica", "Eletromagnetismo", "Física Moderna"
        ],
        "Química": [
            "Estrutura Atômica", "Tabela Periódica", "Ligações Químicas", "Funções Inorgânicas",
            "Estequiometria", "Soluções", "Termoquímica", "Cinética Química", "Equilíbrio Químico",
            "Eletroquímica", "Química Orgânica", "Radioatividade", "Química Ambiental"
        ],
        "Biologia": [
            "Citologia", "Bioquímica", "Metabolismo Energético", "Genética", "Evolução",
            "Ecologia", "Fisiologia Humana", "Botânica", "Zoologia",
            "Microbiologia e Doenças", "Biotecnologia", "Embriologia e Histologia"
        ]
    },
    "Matemática": {
        "Matemática": [
            "Operações e Conjuntos Numéricos", "Razão e Proporção", "Porcentagem", "Regra de Três",
            "Juros Simples e Compostos", "Equações e Inequações", "Funções", "Função Afim e Quadrática",
            "Função Exponencial e Logarítmica", "Progressões (PA e PG)", "Matrizes e Sistemas Lineares",
            "Geometria Plana", "Geometria Espacial", "Geometria Analítica", "Trigonometria",
            "Análise Combinatória", "Probabilidade", "Estatística", "Polinômios e Números Complexos",
            "Escalas e Unidades de Medida"
        ]
    },
    "Redação": {
        "Redação": [
            "Estrutura Dissertativo-Argumentativa", "As 5 Competências do ENEM", "Proposta de Intervenção",
            "Repertório Sociocultural", "Tema e Tese", "Coesão Textual", "Temas Frequentes do ENEM"
        ]
    }
};

const materiasAssuntos = {};
Object.values(areasMaterias).forEach(grupo => Object.assign(materiasAssuntos, grupo));
