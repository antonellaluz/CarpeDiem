# Alterações da versão 4

- **Pausa sobre o nome da atividade**: o texto do bloco (nome + matéria · assunto) agora fica num contêiner com altura limitada, que termina sempre acima da faixa "pausa · 10 min". O texto completo continua no modal.
- **Remanejamento**: uma atividade agora perde no máximo 30 min da duração ORIGINAL (antes só existia o piso de 30 min por bloco, então 90 min podiam virar 30). A regra vale para a tarefa movida e para as vizinhas encurtadas (`REDUCAO_MAXIMA_MIN` e `pisoDaTarefa` em `regras.js`). Consequência: se não houver espaço dentro desse limite, a tarefa fica pendente e o app tenta de novo no dia seguinte.
- **Plano do ITA reescrito com o Edital ITA 2026 (retificado)**: só Matemática, Física, Química, Português (com Redação) e Inglês; assuntos tirados do Anexo D (`ASSUNTOS_POR_PLANO.ita` em `planos.js`); distribuição pelos pesos do item 4.7. ENEM, Fuvest, Unicamp e "Outro vestibular" continuam com a lista geral (ainda sem conferência com os editais).

---

# Alterações da versão 3

- **Sair e Apagar meus dados travavam**: eles esperavam `navigator.serviceWorker.ready`, que nunca termina quando o service worker não está registrado (comum ao rodar localmente). Agora o app nunca espera para sempre (`aguardarServiceWorker` com tempo limite) e as etapas de Sair e Apagar têm tempo limite e avisam se a rede não responder.
- Removido o modal de "agenda do dia" do cabeçalho da semana.

---

# Alterações da versão 2

- Calendário: clicar no dia no topo da semana abre o calendário completo (mensal) com aquele dia selecionado e o painel das tarefas dele (com "Adicionar tarefa neste dia" e "Ver na semana"). No calendário pequeno, clicar num dia abre o dia e o duplo clique abre a semana.
- Calendário: blocos de 1h ou mais mostram matéria · assunto abaixo do nome.
- Tarefas do dia: nome, hora, matéria e assunto; tarefas antigas sem assunto mostram um convite para completar.
- Matéria e assunto agora são obrigatórios ao criar tarefa de estudo; tarefas já criadas podem ser completadas em "Definir assunto" no modal.
- Apagar meus dados: apaga tudo (tarefas, formulário, perfil, lembretes), encerra a sessão, limpa o aparelho (inclusive a marca de primeiro acesso) e volta à tela de boas-vindas. Se algo essencial falhar, nada é removido do aparelho e dá para tentar de novo.
- Novo arquivo: `src/materias.js` (lista de matérias e assuntos compartilhada).
- Confirmado por teste: o remanejamento nunca coloca tarefas em dias passados nem em horários que já passaram hoje (25 cenários, 90 remanejamentos, 0 no passado).

---

# Alterações da versão 1

## Bugs corrigidos
1. Trocar de cronograma pronto dava erro: faltava `excluirEventosNoSupabase` (plural) em `regras.js`.
2. Links com maiúsculas/minúsculas erradas (`Entrar.html`, `Restaurar.html`): arquivos renomeados para `entrar.html` e `restaurar.html`.
3. Tela inicial apagava todos os dados e não tinha "Já tenho conta": agora redireciona quem já se cadastrou e tem o botão.
4. Integral com mais de 9h30 de sono ficava sem blocos nos dias úteis: o plano tenta versões menores (90, 60, 45, 30 min).
5. Semana leve nunca desligava: agora vale 7 dias e tem toggle em Perfil > Preferências.
6. Clique no bloco concluía direto e o duplo clique bagunçava: agora abre o modal (funciona no celular).
7. "Refazer cronograma" apagava tudo: virou "Apagar todas as tarefas" (separado) + cartão "Meu cronograma".
8. Menores: cadastro único (`users_info.html?modo=pronto|proprio`, `cronograma-pronto.html` removido), `tarefa_dia.html` (mockup) removido, `gerarvapid.html` movido para `ferramentas/`, título/assunto de "Leituras obrigatórias", cartão do formulário honesto sobre o status.

## Novidades
- Modal de detalhes (calendário semanal, mensal e página inicial): matéria, assunto, duração, pausas, remanejamento, concluir, remanejar e excluir.
- Matéria e assunto nas tarefas do dia.
- Trocar de vestibular sem perder tarefas fixas, manuais ou blocos concluídos; "Parar de usar o cronograma pronto".
- O plano agora também é salvo na nuvem (renovação e troca funcionam em outro aparelho).
- Remover um plano nunca apaga tarefas suas com título parecido ("Estudar Matemática").
- `verificar.js` detecta links com maiúsculas/minúsculas erradas.

## Ao copiar para o seu repositório (Windows)
O Git no Windows não percebe renomeação só de maiúsculas. Rode:
    git mv src/Entrar.html src/entrar_tmp.html && git mv src/entrar_tmp.html src/entrar.html
    git mv src/Restaurar.html src/restaurar_tmp.html && git mv src/restaurar_tmp.html src/restaurar.html
