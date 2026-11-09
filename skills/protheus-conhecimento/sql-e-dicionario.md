# SQL no Protheus e dicionario (SX3)

## Sempre `RetSqlName()`, `FwxFilial()` e `D_E_L_E_T_ = ' '`

Nunca tabela ou filial fixa (`SA1010`, `'01'`). Todo `FROM`/`JOIN` filtra filial
e registro deletado.
(confirmado, padrao de todos os projetos)

## Campo de tamanho fixo: espacos a direita, nao zeros a esquerda

Campo de 10 posicoes recebendo `"1"` fica `"1         "`, nao `"0000000001"`.
Use `PadR(valor, TamSX3("CAMPO")[1])` para igualar ao tamanho antes de comparar
ou gravar. Nunca assuma zero a esquerda sem confirmar no fonte.
(confirmado, 2026)

## Bloqueio de cadastro (`*_MSBLQL`)

- `'1'` = bloqueado. Registro ativo pode estar `'2'` **ou vazio** (cadastro que
  nunca foi bloqueado). Filtre ativos com `<> '1'`, nunca com `= '2'`.
  (confirmado, 10/2026, SE4 com `E4_MSBLQL` vazio)
- Nem toda tabela tem: o SBM (grupos de produto) padrao nao tem `BM_MSBLQL`.
  (confirmado, 10/2026, SX3 de uma base de cliente)

## Tamanhos que surpreendem

`A4_MUN` (municipio da transportadora) tem 15 posicoes: nomes longos chegam
cortados ("TEIXEIRA DE FRE"). E dado, nao bug.
(confirmado, 10/2026, SX3)

## Como confirmar que um campo existe

1. `grep` nos fontes de outros projetos (ignorando `_binary_*`).
2. Se nao aparecer, nao use sem conferir no SX3. SQL para o usuario rodar:

```sql
SELECT X3_ARQUIVO, X3_CAMPO, X3_TIPO, X3_TAMANHO, X3_DECIMAL, X3_TITULO
FROM SX3010
WHERE X3_CAMPO IN ('A1_COD', 'A1_NOME')
  AND D_E_L_E_T_ = ' '
ORDER BY X3_ARQUIVO, X3_ORDEM
```

(o sufixo `010` e da empresa 01; ajuste para a empresa testada)
(confirmado, 10/2026)

## Estados (UF): SX5 tabela `12`

A SX5 tabela `12` liga a sigla (`X5_CHAVE`) ao nome do estado (`X5_DESCRI`). A
CC2 (municipios) nao serve para isso: so tem a sigla (`CC2_EST`). Conteudo
padrao: 28 chaves, as 27 UFs mais `EX` = `ESTRANGEIRO`, nomes em maiusculas e
sem acento (`PARAIBA`, `SAO PAULO`), tabela compartilhada (`X5_FILIAL` vazio).
Nao ha indice pelo nome: para ir do nome para a sigla, leia a tabela inteira e
compare por igualdade do nome normalizado, nunca `LIKE` (PARA/PARAIBA/PARANA,
MATO GROSSO/MATO GROSSO DO SUL).
(confirmado, 10/2026, `POSICIONE('SX5',1,XFILIAL('SX5')+'12'+UF,'X5_DESCRI')` em fonte de cliente e SQL na SX5 de uma base de cliente)

## `%` e `_` do usuario viram curinga no `LIKE`

Busca montada com `LIKE '%' + valor + '%'` trata `%` e `_` digitados pelo
usuario como curinga: `busca=%` ou `busca=_` lista a tabela inteira. Nao e
injecao (a aspa ja foi escapada), mas a busca deixa de filtrar. Se a busca tiver
de ser literal, escape esses caracteres (clausula `ESCAPE`) ou recuse-os.
(confirmado, 10/2026, teste de API REST: busca=% listou todos os registros do cadastro)

## Tabela de movimento: limite por dias nao segura o tempo

Em tabela de movimento grande (ex.: `SD3`, com dezenas de milhoes de linhas) o
volume por periodo varia muito: o mesmo intervalo de 92 dias respondeu em menos
de 1 s num trimestre e em 49 s noutro, e um ano de um unico produto foi de 0,2 s
a mais de 120 s conforme o produto. Limitar a consulta pela quantidade de dias
nao garante o tempo de resposta. Antes de prometer um limite, meca o volume por
mes e por produto (`COUNT(*)` agrupado) e limite pelo volume, ou confirme que ha
indice pela chave do filtro (data, produto).
(confirmado, 10/2026, medicao em API REST sobre o SD3 de uma base de cliente)

## Portabilidade

Evite `NOLOCK` e `ISNULL` (SQL Server); use `COALESCE`. Concatenacao com `+` e
`SUBSTRING` tambem sao de SQL Server: em base Oracle/Postgres viram `||` e
`SUBSTR`.
(provisorio, 10/2026, portabilidade ainda nao testada em outro banco)

## Somas

Arredonde as somas nas casas decimais do campo no SX3
(`ROUND(SUM(campo), TamSX3('campo')[2])`), senao a resposta sai com sobra de
ponto flutuante.
(confirmado, 10/2026)
