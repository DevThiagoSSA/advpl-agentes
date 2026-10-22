---
description: Registra na base de conhecimento do plugin uma licao de Protheus aprovada pelo usuario
argument-hint: <licao, com a evidencia>
---

Registre na base de conhecimento esta licao: **$ARGUMENTS**

A copia instalada do plugin (`${CLAUDE_PLUGIN_ROOT}`) e cache e e sobrescrita a
cada atualizacao: **nao edite ali**. Edite o repositorio fonte:

1. Ache o repositorio: `claude plugin marketplace list` mostra o caminho do
   marketplace `advpl-agentes`, que e o proprio repositorio do plugin.
2. Leia `skills/protheus-conhecimento/SKILL.md` (indice) e escolha o arquivo do
   assunto. Se nenhum servir, crie um novo e acrescente no indice.
3. Antes de escrever, confira:
   - a licao e geral de Protheus? O que e de um cliente (campo `_Y*`/`_X*`,
     tabela `Z*`, regra propria, nome de cliente, URL, dado real) **nao entra**:
     vai para o `CLAUDE.md` do projeto daquele cliente;
   - ja existe licao parecida? Atualize a existente em vez de duplicar;
   - tem evidencia? Sem prova, entra como `hipotese` em `licoes-pendentes.md`.
4. Escreva no formato do arquivo: titulo curto, o fato, como aplicar, e o
   status entre parenteses - `(confirmado, MM/AAAA, evidencia)`,
   `(provisorio, ...)` ou `(hipotese, ...)`.
5. Mostre o diff ao usuario. Commit so se ele pedir.
6. Lembre o usuario de atualizar o plugin instalado:
   `claude plugin marketplace update advpl-agentes` e depois
   `claude plugin update advpl-agentes@advpl-agentes`, reiniciando a sessao.
