# CarpeDiem
Carpe Diem é um aplicativo que auxilia na organização da rotina de usuários que pretendem prestar vestibular de forma dinâmica e leve. Priorizando o bem-estar do estudante que busca a aprovação.


## Estrutura rápida

- `src/` — o site (páginas, scripts e estilos).
- `src/regras.js` — regras do cronograma, sincronização com o Supabase e perfil.
- `src/planos.js` — cronogramas prontos (ENEM, Fuvest...): escolher, trocar e parar.
- `src/detalhe.js` — modais: detalhes da tarefa (com edição de matéria/assunto) e blocos fixos (aula, almoço, descanso, lazer, sono).
- `src/materias.js` — matérias e assuntos (usado no formulário de tarefa e na edição).
- `ferramentas/gerarvapid.html` — uso local para gerar chaves VAPID. Não faz parte do site.
- `verificar.js` — rode `node verificar.js` antes de subir; ele também pega erro de maiúsculas/minúsculas nos links.

## Cronogramas prontos

- Cada plano está em `PLANOS` (`src/planos.js`). Assuntos específicos de um vestibular ficam em `ASSUNTOS_POR_PLANO`; sem isso, vale a lista geral `ASSUNTOS`.
- Só o plano do ITA foi conferido com o edital (Edital ITA 2026, Anexo D). Atualize a cada novo edital.
- Remanejamento: uma atividade perde no máximo 30 min da duração original (`REDUCAO_MAXIMA_MIN` em `src/regras.js`).

## Fluxo do cronograma

- Tela inicial: só aparece para quem ainda não se cadastrou. Quem volta vai direto ao início.
- Perfil > Meu cronograma: trocar de vestibular, usar um cronograma pronto ou parar de usar. Blocos concluídos, tarefas fixas e as suas nunca são apagadas por essas ações.
- Perfil > Gerenciamento > Apagar todas as tarefas: remove todas as tarefas e o plano, mantendo perfil e meta.
- Perfil > Gerenciamento > Apagar meus dados: apaga tudo (aparelho e nuvem), encerra a sessão e volta à tela inicial.
- Calendário: clicar no dia no topo da semana abre o calendário completo (mensal) com aquele dia selecionado e as tarefas dele. No calendário pequeno, clicar num dia abre o dia (com "Ver na semana") e o duplo clique abre direto a semana.
