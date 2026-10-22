# Faturamento (SIGAFAT)

## Tabelas principais

| Tabela | Conteudo |
| --- | --- |
| SC5 / SC6 | pedido de venda (cabecalho / itens) |
| SC9 | liberacoes do pedido (credito e estoque) |
| SF2 / SD2 | nota fiscal de saida (cabecalho / itens) |
| SF4 | TES (`F4_DUPLIC` = gera duplicata) |
| SE3 | comissoes |
| SA1 / SA3 / SA4 / SB1 / SBM / SE4 | cliente / vendedor / transportadora / produto / grupo / condicao de pagamento |

(confirmado, 10/2026, usadas em API de consulta)

## Rotinas

- `MATA410` - pedido de venda. A legenda padrao do browse (status do pedido) e a
  referencia para "status do pedido". (confirmado, 10/2026)
- `MATA440` - liberacao de pedido. (hipotese - confirmar no menu)

## O que conta como "venda" (faturamento)

`D2_TIPO NOT IN ('D','B')` + TES com `F4_DUPLIC = 'S'`. Remessa, bonificacao,
transferencia entre filiais, devolucao de compra e beneficiamento ficam fora.
Pedido e nota tipo `D`/`B` sao para fornecedor.
(provisorio, 10/2026 - validar com cada cliente; muitos clientes tem um campo
proprio de tipo de operacao e o numero deles nao vai bater com essa regra)

## Vendedor

Vendedor do documento = o principal (`C5_VEND1` / `F2_VEND1`).
(provisorio, 10/2026)

## Conferencias que pegam erro

- Soma dos agrupamentos (por cliente, produto, dia...) = total do periodo.
- Quantidade de notas da lista = quantidade do resumo, com o mesmo filtro.
(confirmado, 10/2026, como teste automatizado)
