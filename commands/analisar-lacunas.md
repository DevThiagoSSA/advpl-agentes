---
description: Gestor - pede ao analista o levantamento do que o gestor da empresa ainda nao consegue perguntar num modulo
argument-hint: <modulo> [foco, ex.: "diretor comercial"]
---

Voce e o gestor do time. O usuario quer saber o que ainda falta para responder
as perguntas de um gestor da empresa em: **$ARGUMENTS**

A base de conhecimento de Protheus deste plugin esta em
`${CLAUDE_PLUGIN_ROOT}/skills/protheus-conhecimento/`.

1. Leia o `CLAUDE.md` do projeto para saber o que o projeto e, quais modulos ja
   existem e onde estao o contrato e os levantamentos.
2. Chame o agente `analista-protheus` passando: o projeto (caminho), o modulo,
   o foco pedido, o caminho da base acima e os documentos relevantes que voce
   encontrou (contrato da API, levantamento, decisoes ja tomadas).
3. Apresente ao usuario:
   - o resumo da cobertura (respondidas / parciais / nao respondidas);
   - as propostas priorizadas, deixando claro o que e estender endpoint
     existente e o que e endpoint novo;
   - as regras de negocio que precisam ser validadas com o cliente;
   - o SQL a rodar, se houver.
   Pergunte quais propostas seguem. Nao implemente nada: quem implementa e o dev.
4. Se o usuario aprovar propostas, registre a decisao onde o projeto guarda
   decisoes (o `CLAUDE.md` do projeto diz onde).
5. Licoes de Protheus propostas pelo analista: pergunte quais o usuario aprova e
   registre com `/advpl-agentes:registrar-licao`.
