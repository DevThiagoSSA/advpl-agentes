---
name: protheus-conhecimento
description: Base de conhecimento de Protheus (AdvPL/TLPP, dicionario SX3, SQL, REST, regras de modulos) com particularidades ja confirmadas em projetos reais. Use antes de escrever, revisar ou testar fonte AdvPL/TLPP, ao escolher tabela ou campo padrao, ao montar SQL do Protheus ou ao investigar um comportamento estranho do Protheus.
---

# Base de conhecimento de Protheus

Particularidades do Protheus aprendidas na pratica. Leia o arquivo do assunto
antes de agir; nao precisa ler tudo.

| Arquivo | Assunto |
| --- | --- |
| `tlpp-advpl.md` | linguagem e framework: comparacao de string, classes, codeblocks, transacao, grid/browse, telas, posicionamento, ExecAuto, NoRound, TLPP x AdvPL |
| `encoding.md` | encoding dos fontes (Latin-1 x UTF-8) e como editar sem corromper |
| `sql-e-dicionario.md` | SQL no Protheus, SX3, tamanho fixo de campo, bloqueio (`_MSBLQL`), gatilhos SX7, parametros SX6, como confirmar campo |
| `rest-tlpp.md` | REST anotado do TLPP, `FWAdapterBaseV2`, formato de resposta TOTVS |
| `modulos/faturamento.md` | rotinas e regras do Faturamento (SIGAFAT) |
| `modulos/financeiro.md` | Financeiro (SIGAFIN): baixas no SE5/SE2, situacao de cobranca, Smart View |
| `modulos/fiscal-nfe.md` | NF-e: TSS (SPED050/054), transmissao por fonte, chave, rejeicoes, Schedule |
| `modulos/estoque.md` | Estoque/PCP: OP, apontamento (MATA250), fechamento (`MV_ULMES`) |
| `ambiente.md` | RPO custom, patch, Inspetor de Objetos, subida, WebAgent, License Server |
| `licoes-pendentes.md` | hipoteses ainda nao confirmadas |

## Status de cada licao

- `confirmado` - visto na pratica (teste, fonte, consulta ao SX3). Pode aplicar.
- `provisorio` - regra adotada num projeto e ainda nao validada com o cliente.
  Aplique sabendo que pode mudar.
- `hipotese` - suspeita sem prova. Nao trate como fato: confirme antes.

## Regras da base

- So conhecimento geral de Protheus. Nada de cliente: nome, URL, campo
  customizado (`_Y*`, `_X*`), tabela `Z*`, regra propria ou dado real. Isso fica
  no `CLAUDE.md` do projeto do cliente.
- Toda licao tem evidencia. Sem evidencia, vai para `licoes-pendentes.md`.
- Licao nova so entra com aprovacao do usuario (`/advpl-agentes:registrar-licao`).
- Nunca invente funcao, metodo, tabela ou campo. Na duvida, confirme no fonte de
  outro projeto, na documentacao TOTVS (TDN) ou com SQL no SX3.
