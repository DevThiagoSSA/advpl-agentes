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

## Contrato de parceria (FATA400): `ADA` / `ADB`

- `ADA` = cabecalho do contrato, `ADB` = itens (`ADB_QUANT`, `ADB_QTDEMP` =
  quantidade ja entregue, `ADB_PEDCOB` = pedido de cobranca do contrato).
- O pedido so puxa contrato com status `B` ou `C` (`Ft400BCtr`); `D` = todo
  entregue. Com o contrato informado a mao no item, o MATA410 trava o item.
- `FT400GRV` e o PE da gravacao do contrato.
- Faturamento do contrato inteiro (entrega futura) sai numa nota so, com
  quantidade redonda igual a do contrato, e nao movimenta estoque: separe com
  `F4_ESTOQUE <> 'N'` quando contar vendas que deveriam ter producao.
(confirmado, 11/2026, fontes de cliente + consultas numa base de cliente)

## PEs do faturamento: quem pode barrar o que

- `M410STTS` roda depois de gravar o pedido; e onde fonte proprio costuma gerar a
  nota na hora (`MaPvlNfs`). Ao gerar a nota ali, veja a licao de posicionamento
  em `tlpp-advpl.md`.
- `M460MARK`: retorno `.F.` impede o processamento do Documento de Saida
  (`Ma460Proc` do mata461).
- `MT410TOK`: validacao do pedido (TudoOk); bom lugar para barrar pedido sem o
  que a nota vai precisar.
(confirmado, 11/2026, fontes padrao e PEs de cliente)

## CFOP: o padrao troca o 1o digito; codigo proprio que copia `F4_CF` nao

Nos fluxos padrao (`MaFisCFO`), o primeiro digito do `F4_CF` e trocado conforme a
UF (5xxx/6xxx), entao 5101 e 6101 na TES dao o mesmo resultado. Fonte proprio que
grava `C6_CF := SF4->F4_CF` direto copia o CFOP cru: ali uma alteracao do `F4_CF`
na TES muda o CFOP da nota e a SEFAZ rejeita (521). Se o CFOP mudou "do nada",
pergunte antes se alguem alterou a TES e procure no fonte quem grava `C6_CF`.
(confirmado, 11/2026, rejeicao 521 apos alteracao de TES numa base de cliente)
