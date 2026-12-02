# Licoes pendentes (hipoteses)

Suspeitas ainda sem prova. Quando uma for confirmada, mova para o arquivo do
assunto com status `confirmado` e a evidencia; quando for descartada, apague.

Formato:

```
## Titulo curto
O que se suspeita e por que.
Como confirmar: teste, fonte ou SQL.
(hipotese, MM/AAAA, de onde veio)
```

---

## Retorno CNAB rodado do FINA740 grava E5_ORIGEM = FINA740
Numa base com cobranca bancaria pesada nao aparece `FINA200` no `E5_ORIGEM` das
baixas, so `FINA740`; como o campo grava o `FunName()` do menu, o retorno CNAB
chamado de dentro do FINA740 provavelmente fica com FINA740. Tambem nao se sabe
se o retorno preenche o `E5_LOTE`.
Como confirmar: processar um retorno CNAB pelo FINA740 e pelo FINA200 direto e
conferir `E5_ORIGEM` e `E5_LOTE` dos movimentos.
(hipotese, 10/2026, levantamento de forma de recebimento)

## MATA685: perda acima do saldo livre do lote da EOF na SB8
Perda de componente com rastro por lote (`B1_RASTRO = L`) maior que o saldo livre
do lote (saldo - empenho) travou a tela com fim de arquivo na SB8. No fonte padrao
2410 (`sigacusa.prx`, `GravaSBC`) o padrao reduz o empenho e faz `dbSeek` na SB8
com `D4_NUMLOTE` em branco; com sublote preenchido a SB8 fica em EOF e o
`GravaB8Emp` faz `RecLock` mesmo assim. Contornos: transferir saldo para o
armazem/lote antes, ou reduzir o empenho na MATA381.
Como confirmar: pilha do `error.log` no momento do erro ou resposta da TOTVS.
(hipotese, 11/2026, chamado aberto com a TOTVS)

## Licenca Intera aparece como "0-Consulta" e 0 em uso
No monitor do License Server, sessoes com licenca Intera aparecem com status
`0-Consulta` e "Uso de Licencas" mostra 0. Artigo da TOTVS (linha RM) diz que a
Intera e amarrada ao usuario e consultada, nao consumida; para o Protheus nao foi
confirmado, e a medicao estaria em "Historico de Consumo".
Como confirmar: documentacao do Protheus ou suporte TOTVS.
(hipotese, 10/2026, monitor do License Server de cliente)
