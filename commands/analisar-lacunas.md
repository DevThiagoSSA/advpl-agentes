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
4. **Salvar a ultima analise.** Grave a analise do agente em
   `.advpl-agentes/ultima-analise.md`, na raiz do projeto (crie a pasta se nao
   existir), **sempre por cima**: o arquivo guarda so a ultima analise ou
   revisao, nunca um arquivo novo por rodada. Comece com a data/hora, o modulo e
   o foco pedido; depois a analise completa do agente (cobertura, propostas,
   regras a validar, SQL). Vale tambem quando o pedido for so revisar uma
   implementacao contra o que o analista apontou antes. Assim o usuario so pede
   "veja a ultima analise" na sessao de desenvolvimento, sem copiar e colar. Se
   a pasta nao estiver no `.gitignore` do projeto, avise o usuario.
5. Se o usuario aprovar propostas, registre a decisao onde o projeto guarda
   decisoes (o `CLAUDE.md` do projeto diz onde).
6. Licoes de Protheus propostas pelo analista: pergunte quais o usuario aprova e
   registre com `/advpl-agentes:registrar-licao`.
