# Estoque e PCP (SIGAEST / SIGAPCP)

## Tabelas principais

| Tabela | Conteudo |
| --- | --- |
| SC2 | ordens de producao (`C2_QUANT`, `C2_QUJE` = ja produzido, `C2_DATRF` = encerramento) |
| SD3 | movimentos internos e apontamentos (`D3_TM`, `D3_DOC`, `D3_NUMSEQ`, `D3_USUARIO` em texto) |
| SD4 | empenhos da OP |
| SG1 | estrutura (`G1_INI`/`G1_FIM` = validade do componente) |
| SB2 / SB8 | saldo por armazem / saldo por lote |
| SB6 | saldo em poder de terceiros |

(confirmado, 11/2026, consultas de apontamento numa base de cliente)

## Fechamento: `MV_ULMES`

`MV_ULMES` e a data do ultimo fechamento de estoque. Movimento com data ate ela
nao aceita estorno nem inclusao: correcao de periodo fechado vira ajuste no mes
aberto (movimento interno) ou reabertura do estoque com reprocessamento do custo.
Corrigir antes do fechamento do mes evita o ajuste manual.
(confirmado, 11/2026, base de cliente)

## MATA250 (apontamento de producao): por que recusa

- `QUANTVAZIO`: quantidade zero (`A250TudoOk`);
- `A250ENCERR`: OP encerrada (`C2_DATRF` preenchido);
- `MV_ESTNEG = N` sem saldo de componente (`A250Estoq`);
- acima da quantidade da OP passa, porque `MV_GANHOPR` tem padrao `.T.`.

Aceita estorno por rotina automatica (`A250Estorn`). O erro do ExecAuto so
aparece na tela: em rotina que aponta depois de outro documento ja gravado (ex.:
nota emitida), grave o erro em arquivo (`MostraErro(cDir, cArq)`) para nao perder
a causa.
(confirmado, 11/2026, fonte padrao mata250.prx e teste com erro forcado)

## Rotina que aponta producao a partir da venda: o que vigiar

Desenho comum em fonte proprio: emitir a nota e depois apontar a producao do
produto vendido. Os furos que aparecem:
- a falha do apontamento so vira mensagem, e a nota ja saiu;
- excluir a nota ou o pedido nao estorna a producao apontada;
- OP procurada pelo registro posicionado (`ADA`, `SC2`) de outra transacao da
  sessao cai na OP de outro contrato.
Prefira conferir/criar a OP antes de gerar a nota, passar a OP explicitamente e
registrar o resultado num log.
(confirmado, 11/2026, apontamentos faltando e multiplicados numa base de cliente)

## Conferir vendido x produzido

Compare a venda (`SD2`) com o apontamento (`SD3`, TM de producao) por filial,
produto e dia, sem filtrar por uma TES so: venda do mesmo produto sai por varias
TES, e o filtro esconde casos. Separe o faturamento antecipado com
`F4_ESTOQUE <> 'N'`. Conferir por contagem (notas x apontamentos) nao se confunde
com quantidade errada; conferir por quantidade pega as duas coisas.
(confirmado, 11/2026, investigacao de venda sem apontamento)
