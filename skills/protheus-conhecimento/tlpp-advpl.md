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

## Funcao que reposiciona o alias dentro de um laco `DbSkip` quebra o laco

Funcao chamada dentro de `While !Eof() ... DbSkip()` que faz `MsSeek`/`DbGoTo` no
mesmo alias (ex.: voltar ao primeiro item da nota) devolve o cursor em outro
registro: o `DbSkip` seguinte repete ou pula itens. Ja aconteceu de o item 2 de
uma nota ser gravado 5 vezes. Dentro da funcao, salve e restaure a posicao
(`GetArea`/`RestArea`), ou guarde os `Recno()` no laco e processe depois, com
`DbGoTo` em cada um.
(confirmado, 11/2026, PE de documento de entrada com nota de 2 itens)

## Depois de gerar outro documento, as tabelas ficam posicionadas nele

Dentro de um PE, chamar rotina que grava outro documento (`MaPvlNfs`, ExecAuto
de pedido ou nota) deixa `SD2`/`SF2`/`SC5` posicionados no documento novo. Ler
`SD2->D2_QUANT` depois disso pega a quantidade da outra nota. Guarde em `Local`
o que precisa antes da chamada, ou reposicione pela chave do documento original.
Posicionar a `SD2` pela chave da `SF2` tambem falha se a `SF2` foi desposicionada;
pelo `C6_NOTA` do pedido e seguro.
(confirmado, 11/2026, quantidade de outra nota usada num apontamento de producao)

## ExecAuto: zere `lMsErroAuto` antes de cada chamada

Em laco de ExecAuto, faca `lMsErroAuto := .F.` antes de cada `MsExecAuto`: o
erro de uma chamada anterior continua `.T.` e a seguinte parece ter falhado.
(confirmado, 11/2026, correcao de PE com um ExecAuto por item)

## `MostraErro(cDir, cArq)` grava o log sem abrir tela

Com caminho e arquivo, o `MostraErro` so copia o log para o arquivo e devolve o
texto (matxfunb.prx). Serve para registrar o erro de ExecAuto em rotina que nao
pode parar com tela, e mostrar o texto depois num `Aviso`.
(confirmado, 11/2026, fonte padrao matxfunb.prx e teste com erro do MATA250)

## `NoRound` com ponto flutuante: arredonde antes de cortar

`55.65 * 14.45` vale `804.14249999...` em ponto flutuante, e
`NoRound(x, 4)` devolve `804.1424`, perdendo a ultima casa. Use
`NoRound(Round(x, 8), nDec)`. Pegue as casas de `TamSX3("CAMPO")[2]` e a mascara
de `PesqPict("TAB", "CAMPO")`, para o fonte acompanhar o dicionario.
(confirmado, 11/2026, teste com 14,45 t x 55,65 kg/t)

## TLPP checa tipos que o AdvPL ignora

Ao passar um `.PRX`/`.prw` para `.tlpp`:
- `As Char` vira `As Character`, `As Block` vira `As CodeBlock`;
- `StaticCall` nao existe: remova;
- variavel tipada comparada com `Nil` e declaracao errada do proprio fonte
  (variavel `As Numeric` recebendo texto) dao "Incompatible types between X and
  Y". Use `Static x := Nil` sem tipo, ou teste com `Empty()`.
(confirmado, 10/2026, FINR190 padrao convertido para `.tlpp`)

## Linter do TDS: `Classe():New():Metodo()` em `.tlpp` da "Syntax Error"

Instanciar e chamar o metodo na mesma expressao faz o linter da extensao TOTVS
apontar erro de sintaxe com mensagem enganosa (ex.: "Use of reserved language
word (DTOS)"). Guarde o objeto numa `Local` e chame o metodo depois. Quando a
mensagem do linter nao bate com a linha, procure chamada encadeada.
(confirmado, 11/2026, so no linter; nao testado se o compilador recusa)

## Trazer de volta um relatorio padrao antigo como User Function

Copie o `.PRX` padrao, troque `Function <rotina>` por `User Function` e as demais
`Function` publicas por `Static Function`. No menu (Configurador), item do tipo
"Funcao de Usuario" leva o nome **sem** `U_` no Programa: o menu acrescenta o
`U_` sozinho, e com `U_` da Help `NO_IX` (vira `U_U_ROTINA`).
(confirmado, 10/2026, FINR190 recriado para substituir relatorio do Smart View)

## `.ch` mais antigo que o fonte: "invalid constant STRxxxx"

Os `.ch` de strings dos relatorios (`finr190.ch` etc.) do pacote de includes podem
ser mais antigos que o fonte e nao ter os `STR` novos. Confira os `STR` usados
contra o bloco em portugues do `.ch` (o `#else` depois de `#ifdef ENGLISH`) e
defina os que faltam no fonte com `#ifndef STRxxxx`, usando o texto do comentario
ao lado do uso. Cuidado quando o `STR` entra em SQL ou comparacao: o texto tem de
bater com o que a rotina grava.
(confirmado, 10/2026, compilacao do FINR190 2410 com includes de 2023)

## Ponto de entrada: confira a assinatura padrao antes de chamar `ExecBlock`

Quando a TOTVS acrescenta parametro num `ExecBlock` padrao, o fonte proprio que
chama a mesma funcao sem o parametro novo quebra sem erro de compilacao. Ex.: o
pacote de NF-e de 11/2026 passou a ler `PARAMIXB[8]` (modalidade) no gerador do
XML; a chamada sem ele gerou chave de 43 posicoes e o TSS recusou ("Falha no
Schema"). Ao atualizar fonte padrao, compare as chamadas `ExecBlock` das copias
proprias com as do padrao novo.
(confirmado, 11/2026, copia propria da transmissao de NF-e)
