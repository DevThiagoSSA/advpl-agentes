# advpl-agentes

Plugin do Claude Code para projetos Protheus (AdvPL/TLPP). Monta um pequeno time:

| Papel | Quem | Faz |
| --- | --- | --- |
| Dev | voce, numa sessao propria | implementa e compila |
| Gestor | a sessao principal do Claude | recebe o pedido, delega, consolida e devolve o "pedido para o dev" |
| QA (`qa-advpl`) | agente | revisa o fonte contra as regras, escreve e roda testes, entrega relatorio com evidencia; nao altera fonte |
| Analista (`analista-protheus`) | agente | levanta o que o gestor da empresa precisaria perguntar e o que ainda falta; responde qual tabela/campo/regra usar |

E uma base de conhecimento de Protheus (`skills/protheus-conhecimento/`) que
cresce com o uso: cada licao nova entra com evidencia e com a sua aprovacao.

## Instalar

Este repositorio e ao mesmo tempo o plugin e o "marketplace" (o catalogo de onde
o Claude Code instala). No terminal:

```bash
claude plugin marketplace add ~/Dev/sandbox/advpl-agentes
claude plugin install advpl-agentes@advpl-agentes
```

Depois abra uma sessao nova (ou recarregue a janela do VS Code). Para conferir:

```bash
claude plugin list
```

Tambem da para fazer tudo pelo menu `/plugin` dentro do Claude Code.

## Usar

Dentro de um projeto:

```
/advpl-agentes:testar-modulo cadastros (entraram grupos, condicoes, transportadoras e fornecedores)
/advpl-agentes:analisar-lacunas faturamento
/advpl-agentes:registrar-licao <a licao, com a evidencia>
```

Ou em linguagem natural ("chama o QA para testar o faturamento"): o Claude ve a
descricao dos agentes e delega.

## Atualizar depois de mudar o plugin

O Claude Code roda uma copia do plugin (cache). Depois de editar este
repositorio (ex.: licao nova na base):

```bash
claude plugin marketplace update advpl-agentes
claude plugin update advpl-agentes@advpl-agentes
```

e abra uma sessao nova. Para conferir a estrutura antes:
`claude plugin validate ~/Dev/sandbox/advpl-agentes`.

## Compartilhar

Suba este repositorio no GitHub (privado ou da empresa). Quem for usar roda
`claude plugin marketplace add <usuario>/<repositorio>` e o mesmo `install`. Licao
nova de qualquer pessoa entra por pull request, revisada antes de valer para
todos.

## Regras da base de conhecimento

- So conhecimento geral de Protheus. Nada de cliente (nome, URL, campo
  `_Y*`/`_X*`, tabela `Z*`, dado real): isso fica no `CLAUDE.md` do projeto.
- Toda licao tem status (`confirmado`, `provisorio`, `hipotese`) e evidencia.

## Proximos passos

- Fonte de QA no cliente (TLPP com REST + ExecAuto) para testar regra de negocio
  de rotinas como o pedido de venda, num ambiente de teste.
- Teste de tela (TIR / SmartClient HTML).
