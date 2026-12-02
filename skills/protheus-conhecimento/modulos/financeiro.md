# Financeiro (SIGAFIN)

## E5_MOEDA nao e forma de recebimento

Na baixa de titulo (FINA070, pelo FINA740, baixa automatica ou ExecAuto) o
`SE5.E5_MOEDA` guarda o codigo da **moeda** (`01`), nao o numerario. O FINR190
padrao faz `Val(E5_MOEDA)` e, quando da 0, usa o `A6_MOEDA` do banco. So no
movimento bancario manual/transferencia (FINA100) e no SIGALOJA o campo e
numerario (`R$`, `CH`, `C1`-`C5`, `DO`, `TB`, `TC` e as chaves da tabela 14 do
SX5).

Como aplicar: nao agrupar recebimento de titulo por `E5_MOEDA` para dizer "como
o cliente pagou", nem descrever o campo pela tabela 06 do SX5 (a chave `01` la
pode ser um registro de localizacao, ex.: `*USO VER ARGENTINA*`).
(confirmado, 10/2026, FINR190/FINR470 padrao + base de cliente com todas as
baixas a receber em `01` e nenhuma em `R$`/`CH`/`CC`/`CD`)

## Como o titulo foi recebido: situacao de cobranca na baixa

O padrao nao tem campo "forma de recebimento" na baixa. O que ele guarda e onde o
titulo estava cobrado na hora da baixa: `SE5.E5_SITCOB` (C 1), gravado no
proprio movimento, com descricao e atributos na `FRV` (`FRV_CODIGO`,
`FRV_DESCRI`, `FRV_BANCO`, `FRV_DESCON`). O FINR190 usa o `E5_SITCOB`. O
`E1_SITUACA` e a situacao **atual** do titulo; use-o so quando o `E5_SITCOB`
vier vazio (registro antigo).

- A `FRV` e cadastro do cliente: alem das padrao (0 carteira, 1 simples,
  2 descontada...), pode ter codigos proprios como PIX ou cartao.
- `FRV_BANCO = 1` aparece tambem em PIX, cartao, cartorio e judicial: nao
  significa boleto. `FRV_DESCON = 1` marca as descontadas.
- Em carteira, deposito, TED, PIX manual, cheque e dinheiro nao se distinguem.

(confirmado, 10/2026, FINR190 padrao + base de cliente: `E5_SITCOB` preenchido
em quase todas as baixas do ano e igual ao `E1_SITUACA` atual em ~99,8%)

## E5_ORIGEM grava o programa do menu

O `E5_ORIGEM` recebe o `FunName()` da rotina chamada pelo menu, cortado em 8
posicoes: baixa feita de dentro do FINA740 fica `FINA740`, e baixa por
`MsExecAuto(FINA070)` numa rotina propria fica com o nome dessa rotina.

Como aplicar: nao usar o `E5_ORIGEM` para saber qual operacao fez a baixa
(manual, retorno CNAB...), so qual menu foi usado.
(confirmado, 10/2026, rotina propria de baixa por ExecAuto gravando o proprio
nome; FINR190 compara com `'FINA100 '`)

## Banco da baixa a pagar: `E2_BCOPAG`, nao `E2_PORTADO`

O banco/caixa da propria empresa por onde o titulo a pagar foi baixado fica em
`SE2.E2_BCOPAG` (gravado por FINA080/090/091/300/190). O `E2_PORTADO` nao recebe o
banco da baixa manual. Agencia e conta da baixa so existem no movimento
(`SE5`/`FK5`).
(confirmado, 10/2026, fontes padrao 12.1.2410)

## Smart View do financeiro: limites que levam a voltar o relatorio antigo

- Os objetos podem vir so com "Visao de Dados" e "Tabela Dinamica" (sem
  relatorio impresso): o usuario so consegue exportar planilha.
- O filtro (+ Regra) lista apenas campos de tabela do schema do objeto
  (`aliasToSchema`). Propriedades calculadas (`finAddProperty`, ex.: razao
  social, CNPJ) aparecem como coluna mas nao filtram.
- A Personalizacao de Campos (`APCFG770`) inclui campo de tabela no objeto, mas o
  campo confirmado nao pode ser removido depois.
- Saida comum: trazer o TReport antigo como User Function (ver `tlpp-advpl.md`).
(confirmado, 10/2026, FINSV010/FINSV027 e fontes padrao 2410)
