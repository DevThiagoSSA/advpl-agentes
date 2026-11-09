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
