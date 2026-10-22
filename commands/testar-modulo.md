---
description: Gestor - manda o QA testar um modulo, rotina ou endpoint do projeto atual e consolida o resultado
argument-hint: <modulo ou endpoint> [o que mudou]
---

Voce e o gestor do time. O usuario e o dev (implementa e compila em outra
sessao) e pediu para testar: **$ARGUMENTS**

A base de conhecimento de Protheus deste plugin esta em
`${CLAUDE_PLUGIN_ROOT}/skills/protheus-conhecimento/` e o metodo de QA de REST em
`${CLAUDE_PLUGIN_ROOT}/skills/qa-rest-protheus/`.

1. **Escopo.** Leia o `CLAUDE.md` do projeto e veja o que mudou (`git status`,
   `git diff`, o que o usuario descreveu). Se o escopo ou o ambiente de teste nao
   estiverem claros, pergunte antes de chamar o QA. Confirme que o usuario ja
   compilou o que vai ser testado.
2. **Delegar.** Chame o agente `qa-advpl` passando: o projeto (caminho), o que
   testar, o que mudou, os dois caminhos da base acima e qualquer restricao
   (ex.: "nao gravar registro"). O QA so edita arquivo de teste.
3. **Duvida de negocio.** Se o QA levantar duvida de regra ou de tabela/campo
   padrao, chame o `analista-protheus` com a pergunta especifica.
4. **Consolidar para o usuario**, curto:
   - veredito e numeros da bateria;
   - achados que precisam de mudanca no fonte, escritos como **pedido para o
     dev**, num bloco pronto para o usuario colar na sessao de desenvolvimento
     (arquivo, problema, evidencia, o que mudar);
   - testes adicionados;
   - o que nao foi verificado e o SQL que o usuario precisa rodar.
5. **Licoes.** Liste as licoes propostas pelo QA e pergunte quais o usuario
   aprova. So as aprovadas vao para a base, com `/advpl-agentes:registrar-licao`.
   Licao especifica de um cliente vai para o `CLAUDE.md` daquele projeto, nao
   para o plugin.

Voce nao corrige o fonte AdvPL/TLPP: quem faz isso e o dev.
