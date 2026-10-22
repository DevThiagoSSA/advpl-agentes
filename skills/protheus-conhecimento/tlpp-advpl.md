# AdvPL / TLPP - linguagem e framework

## Comparacao de string com `==` e exata, inclusive no tamanho

`==` compara conteudo e tamanho. Campo character de tamanho fixo guarda o valor
com espacos a direita (`"Faturado  "`), entao `campo == "Faturado"` da `.F.`.
Envolva o lado do campo em `AllTrim()` ao comparar com literal mais curto
(`AllTrim(campo) == "Faturado"`), a menos que os dois lados tenham o mesmo
tamanho confirmado (ex.: dois campos do mesmo tipo/tamanho).
(confirmado, 09/2026, validacao de status que nunca disparava em tela de cliente)

## Dado `Protected`/`Private` dentro de codeblock estoura em runtime

Usar `::campo` protegido dentro de um codeblock que executa depois (callback de
grid, `AddMarkColumns` etc.) da `"Invalid call to a PROTECTED data"`, mesmo com o
codeblock definido dentro de um metodo da propria classe: o `::campo` vira envio
de mensagem (`SELF:CAMPO`), nao acesso direto. Copie para uma `Local` no metodo
e use a `Local` dentro do codeblock.
(confirmado, 09/2026, callback de marcacao de `FWBrowse`)

## Metodo `PRIVATE` chamado via codeblock em `FWMsgRun` quebra

Evite essa combinacao: deixe o metodo publico ou chame fora do codeblock.
(confirmado, 2026)

## Transacao: `DisarmTransaction()` antes de `THROW`

Dentro de `Begin Transaction`, chame `DisarmTransaction()` antes de lancar a
excecao com `THROW`.
(confirmado, 2026)

## Varredura completa do alias de um grid: salve e restaure a posicao

Funcao que faz `DbGoTop()` + loop de `DbSkip()` no alias de um `FWBrowse` (ex.:
marcar/desmarcar todos) precisa de `aArea := (alias)->(FWGetArea())` antes e
`FWRestArea(aArea)` depois. Sem isso o cursor do browse fica fora de sincronia:
se a varredura termina no topo, a grade "volta" para la e parece repetir dados ou
travar a selecao; se termina em `Eof()`, a grade pode parecer vazia. So parece
funcionar quando o usuario ja estava na primeira linha.
(confirmado, 09/2026, botao "marcar todos" de grid)

## Cursor de browse: `MPSysOpenQuery` + `FWTemporaryTable`

Padrao adotado para montar o alias de um browse a partir de query.
(confirmado, 2026, padrao de projetos)

## Telas de dialogo

Padrao `DEFINE MSDIALOG`, `TSAY`, `LISTBOX`, `SBUTTON TYPE 1/2`, sempre com
constantes confirmadas no fonte.
(confirmado, 2026, padrao de projetos)

## `SToD` de data inexistente devolve data vazia

`SToD("20260230")` (30 de fevereiro) nao da erro: devolve data vazia. Para
validar data de entrada, converta e trate `Empty(SToD(cData))` como data
invalida.
(confirmado, 10/2026, teste de API REST: data 2026-02-30 devolveu 400 por essa validacao)

## `Val()` le o ponto como decimal: "1.000" vale 1

`Val("1.000")` devolve 1, nao mil. Em parametro inteiro (pagina, quantidade,
dias), o usuario brasileiro que escreve `1.000` recebe 1 sem aviso. Para
inteiro, recuse o ponto (400); para decimal, documente que o separador e o
ponto e que nao ha separador de milhar.
(confirmado, 10/2026, teste de API REST: `1.000` e `1` deram o mesmo resultado num filtro de dias)

## `FWGetSX5`: ler tabela generica da SX5

`FWGetSX5(cTabela[, cChave[, cIdioma]])` devolve um array de linhas
`{filial, tabela, chave, descricao}` (ex.: `aRet[1][4]` = descricao); sem a
chave, devolve a tabela inteira. E a forma documentada (cuida de filial e
idioma). Exige LIB 20170511 ou mais nova; o parametro de idioma so existe a
partir da 20190705 (sem ele, usa o idioma do usuario). `PosSX5` nao aparece em
nenhum fonte: nao use.
(confirmado, 10/2026, `FwGetSX5("13", SF4->F4_CF)` em fonte padrao de NF-e e TDN)

## Normalizar texto livre: `Upper(FwNoAccent(DecodeUTF8(x)))`

Para comparar texto vindo de REST/usuario com cadastro, normalize os dois lados
com `Upper(FwNoAccent(...))`; texto do REST pode precisar de `DecodeUTF8` antes
(se nao devolver texto valido, use o original). Evite `NoAcento`: varios fontes
padrao a declaram como `Static Function` local, e ela pode exigir conversao
OEM/ANSI.
(confirmado, 10/2026, `Upper(FwNoAccent(DecodeUTF8(cMunicipio)))` em API REST de cliente)

## Como confirmar se uma funcao existe

`grep` nos fontes de outros projetos (ignorando os arquivos `_binary_*`). O
`.vscode/.advpl/_binary_functions.tlpp` de um projeto lista as funcoes binarias
do RPO, mas nao as de framework: `ExistBlock` e `ExecBlock` nao aparecem la e
existem.
(confirmado, 10/2026)

## Ponto de entrada

`ExistBlock(cPE)` + `ExecBlock(cPE, .F., .F., aParam)`. Os parametros chegam no
`PARAMIXB`; objeto JSON passado vai por referencia (o PE pode alterar direto).
(confirmado, 10/2026, PEs de API REST)
