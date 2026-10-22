# REST no TLPP e FWAdapterBaseV2

## Status HTTP: `oRest:setStatusCode`, nao `SetStatus`

No REST anotado do TLPP (`@GET(endpoint=...)`), `SetStatus` e do WSRESTFUL antigo
e da erro 500. Use `oRest:setStatusCode(nStatus)`.
(confirmado, 10/2026, dava 500 em todo detalhe e em toda resposta de erro)

## `FWAdapterBaseV2` devolve o nome da propriedade em minusculo

O nome mapeado em `AddMapFields('nomeFantasia', ...)` sai como `nomefantasia` no
JSON. Para devolver camelCase, guarde os nomes mapeados e troque
`"nomefantasia":` por `"nomeFantasia":` no JSON final (aspas dentro de valores
saem escapadas, entao a troca com `":` so pega o nome da propriedade).
(confirmado, 10/2026)

## Agregacao sempre em subquery

O adapter nao aceita `SUM`/`COUNT` no `#QueryFields#`. Monte a agregacao numa
subquery e faca `SELECT #QueryFields# FROM ( ... ) X WHERE #QueryWhere#`.
(confirmado, 10/2026)

## Coluna de `LEFT JOIN` com `COALESCE`

Nulo vindo de `LEFT JOIN` atrapalha o adapter: `COALESCE(SBM.BM_DESC, ' ') BM_DESC`
dentro da subquery.
(confirmado, 10/2026)

## O que o adapter ja faz bem

Nas listas do `FWAdapterBaseV2`: datas em ISO (`AAAA-MM-DD`), trim dos textos e
UTF-8 correto. `SetOrder` aceita `DESC` e varias colunas.
(confirmado, 10/2026)

## Parametro de query nunca direto no SQL

Entrada de texto livre (ex.: vinda de IA/WhatsApp) passa por funcao que escapa
aspas (`'` -> `''`), valida data/numero e limita tamanho (`TamSX3`). Teste com
`D'AGUA` e com `' OR '1'='1`.
(confirmado, 10/2026)

## Formato de resposta padrao TOTVS

- Lista: `{ "items": [...], "hasNext": bool, "remainingRecords": n }`.
- Erro: `{ "code": n, "message": "...", "detailedMessage": "..." }` com status
  HTTP 400/404/500.
- O 401 (sem autenticacao) vem do proprio servidor REST e pode nao ser JSON.
(confirmado, 10/2026)

## Empresa/filial pelo header `tenantId`

`tenantId: <empresa>,<filial>` (ex.: `01,01`) posiciona empresa e filial; dentro
do endpoint `FwxFilial()` funciona normalmente.
(confirmado, 10/2026)
