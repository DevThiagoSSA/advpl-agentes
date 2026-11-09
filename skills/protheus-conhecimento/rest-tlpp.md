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
aspas (`'` -> `''`), valida data/numero e valida o tamanho (`TamSX3`). Teste
com `D'AGUA` e com `' OR '1'='1`.
(confirmado, 10/2026)

## Parametro maior que o campo: 400, nunca cortar

Cortar o valor no tamanho do campo faz a consulta achar outro registro ou outro
valor, e a API devolve 200 como se estivesse certo: `uf=Paraiba` cortado em 2
letras vira `PA` e traz os cadastros do Para; `uf=Minas Gerais` vira `MI` e
volta lista vazia. Valor maior que o `TamSX3` do campo nao existe na base:
devolva 400 citando o parametro e o tamanho maximo (ou converta, quando houver
traducao segura, como nome do estado para sigla). Teste com o nome por extenso e
com um codigo real seguido de digitos.
(confirmado, 10/2026, teste de API REST: uf por extenso trouxe outro estado com status 200)

## Medir o tamanho antes de escapar a aspa

Compare o tamanho do valor com o campo **antes** de escapar `'` para `''`; so
depois faca o `PadR` e o escape. `'ZZZZZ` (6 caracteres) cabe num campo C6, mas
escapado ocupa 7: medir depois rejeita um valor valido, e cortar depois pode
partir um par de aspas ao meio e quebrar o SQL.
(confirmado, 10/2026, teste de API REST: codigo com aspa no tamanho exato do campo devolveu 200)

## `getQueryRequest()`: nomes como vieram e chave com maiusculas

`oRest:getQueryRequest()` devolve um `JsonObject`. `GetNames()` traz os nomes
dos parametros exatamente como vieram na URL, e a busca por chave diferencia
maiusculas: `jQuery['dataIni']` nao acha `dataini`. Um `&` sobrando no fim da
URL nao cria chave vazia. Para recusar parametro que a rota nao conhece, compare
`GetNames()` com os nomes lidos (caixa exata) e tolere os de paginacao (`page`,
`pageSize`).
(confirmado, 10/2026, teste de API REST: `busca` numa rota sem esse parametro e `dataini` no lugar de `dataIni` voltaram 400 pela comparacao com `GetNames()`; `?&` no fim da URL voltou 200)

## Recusar parametro nao lido: ler tem que ser aplicar

Quando a rota recusa com 400 o parametro que ela nao leu, "lido" vira sinonimo
de "aceito". Parametro lido no topo do metodo e aplicado so num ramo (ex.: filtro
de valor so na resposta agrupada) passa como aceito no outro ramo e e ignorado em
silencio: 200 com o resultado sem o filtro. Leia cada parametro dentro do ramo
onde ele e usado, para o outro ramo recusar.
(confirmado, 10/2026, teste de API REST: `valorMinimo` lido sempre e aplicado so no agrupado; na lista voltou 200 com todos os registros, e o 400 de outro parametro listava `valorMinimo` entre os aceitos)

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
