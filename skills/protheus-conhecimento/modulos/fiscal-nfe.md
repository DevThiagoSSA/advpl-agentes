# NF-e (SPED NF-e / TSS)

## Tabelas do TSS

| Tabela | Conteudo |
| --- | --- |
| SPED050 | nota enviada ao TSS (`NFE_ID` = serie + numero) |
| SPED054 | retorno da SEFAZ: **uma linha por envio** (`NFE_ID`, `NFE_CHV`, cStat) |
| SF3 | livro fiscal; a transmissao automatica parte dela |

O pacote de RDMAKE de NF-e de 11/2026 passou a montar o ID no TSS por
`getIdTSS()` (que chama `spedTSSID()` do RPO) e a ler o retorno com `getERPID()`.
Enquanto o RPO nao tiver `spedTSSID`, o ID continua serie + numero. Consulta
propria a SPED050/SPED054 tem de seguir o mesmo formato de ID.
(confirmado, 11/2026, danfeii.prw do pacote TOTVS 06/11/2026)

## Reenvio com o mesmo numero: leia so o retorno novo

Como a SPED054 guarda uma linha por envio, consultar o status de uma nota
reenviada pode pegar a resposta antiga (ex.: a rejeicao anterior). Antes de cada
envio guarde o `MAX(R_E_C_N_O_)` da SPED054 daquela nota e, depois, considere so
as linhas acima dele.
(confirmado, 11/2026, nota rejeitada duas vezes lida como a primeira rejeicao)

## Transmitir uma nota por fonte com a rotina padrao

O mesmo caminho do `transmiteAutoNFE` (autoNfeBusiness.prw):

```advpl
Private bFiltraBrw := {|| Nil}   // a SpedNFeTrf reaplica no fim o filtro do browse da NF-e Sefaz

cIdEnt := RetIdEnti()
cAmbiente   := getCfgAmbiente(@cErro, cIdEnt, "55")
cModalidade := getCfgModalidade(@cErro, cIdEnt, "55")
cVersao     := getCfgVersao(@cErro, cIdEnt, "55")
DbSelectArea("SF3")   // a transmissao faz dbClearFilter no alias recebido
Processa({|lEnd| SpedNFeTrf("SF3", cSerie, cDoc, cDoc, cIdEnt, cAmbiente, cModalidade, cVersao, @lEnd)})
```

- Sem a `Private bFiltraBrw`, fora da tela NF-e Sefaz, a transmissao cai com
  "variable does not exist BFILTRABRW" **depois** do envio.
- Passar `SF1`/`SF2` como alias limpa o filtro do browse da rotina que chamou;
  por isso `SF3`.
- `RetIdEnti`/`SpedNFeTrf` sao do SPEDNFE.PRX; `getCfg*` do TSSConfig.prw.
- Sem configuracao do TSS (`cAmbiente`/`cModalidade`/`cVersao` vazios) nao envie.
(confirmado, 11/2026, entrada transmitida e autorizada por PE do documento de entrada)

## `F1_CHVNFE` / `F2_CHVNFE`: quem grava e por que importa

No padrao quem grava a chave e a `SpedGrvChv` na transmissao (no fonte 2410, so
quando recebe o alias `SF1`/`SF2`) e o DANFE depois da autorizacao. Transmissao
por copia propria antiga pode nao gravar. Nota que referencia outra (devolucao,
retorno) cita a original pelo `F1_CHVNFE`: vazio, a referencia sai com outra
chave e a SEFAZ rejeita com **267** ("Chave referenciada inexistente"). Ao
transmitir por fonte, grave a chave na autorizacao (`NFE_CHV` da SPED054) e
`F1_FIMP = 'S'`.
(confirmado, 11/2026, rejeicao 267 em retornos de entradas transmitidas por fonte proprio)

## cStat que tratar como autorizada

`100` e `150` ("autorizada fora de prazo", nota lancada dias depois da emissao).
Codigo que so aceita 100 trata a 150 como falha.
(confirmado, 11/2026, entradas autorizadas com 150)

## Rejeicoes ja diagnosticadas

- **629** (valor do produto difere de qCom x vUnCom): veja as casas de `vUnCom`
  no XML. O `XmlNfeSef` padrao usa 10 casas; copia propria do gerador com 2 casas
  rejeita sempre que o valor unitario tem 3+ casas.
  (confirmado, 11/2026, a mesma nota rejeitada por copia propria e autorizada pela NF-e Sefaz)
- **1157** (data de previsao de entrega nao permitida para a modalidade de
  frete): o pacote de 11/2026 gera `dPrevEntrega` com qualquer frete; com frete
  FOB a SEFAZ rejeita. Gere so com CIF.
  (confirmado, 11/2026, ajuste no nfesefaz.prw do pacote)
- **TSS "002 / 029 Falha no Schema do XML"** (atributo Id da infNFe): chave com
  43 posicoes, sem o tpEmis. Ver a licao de `ExecBlock` em `tlpp-advpl.md`.
  (confirmado, 11/2026)
- **521**: CFOP incompativel com a UF. Ver `modulos/faturamento.md`.
- **176** ("IE do local de entrega nao informada"): grupo de local de entrega com
  CNPJ, sem IE, de contribuinte com IE ativa naquela UF. Grupo com
  `<CNPJ></CNPJ>` vazio passou na SEFAZ.
  (confirmado, 10/2026, homologacao; a regra vem da NT 2026.007, so por fonte secundaria)
- **514** (CNPJ do local de entrega invalido): CNPJ zerado ou com DV invalido
  (regra G02-10), nao UF divergente.
  (provisorio, 10/2026, MOC; nao reproduzido)

## Transmissao automatica (Schedule `autoNfeTrans`)

- Pergunta `AUTONFE` (so a serie). A `retQueryTrans` (SPEDNFE.PRX) pega na SF3
  tudo da filial e serie pendente (entradas de formulario proprio e saidas, sem
  `F3_CODRET`/`F3_CODRSEF`, nao canceladas, ultimos `MV_QTDTRAN` dias, maximo 60).
- Quem decide o envio e a `NfeVldAuto`: `F1_FIMP`/`F2_FIMP` em `" " + MV_NFEAUTR`
  e, na entrada, `F1_FORMUL = 'S'` e `F1_STATUS` diferente de B/C. Entrada sem
  SF3 nunca vai.
- Nao ha opcao padrao para transmitir so entradas: ou serie exclusiva, ou o PE
  `FISVALNFE` (testando `FWIsInCallStack("execJobAuto")`, porque ele roda tambem
  na transmissao manual).
- Le `&(GetNewPar("MV_MODTAUT", '{"55"}'))`: parametro existente e vazio quebra
  (ver `sql-e-dicionario.md`).
- Se o TSS da base de teste apontar para o da producao (`MV_SPEDURL`), ligar o
  job no teste autoriza notas de verdade.
(confirmado, 11/2026, leitura do SPEDNFE.PRX e parametros de uma base de cliente)

## DANFE NT 2026.010 (reforma tributaria)

O pacote emergencial de 11/2026 acrescenta o leiaute novo ao lado do atual,
escolhido por `dDataBase >= MV_DNF2026` (parametro tipo D; ausente = 01/12/2026).
O `.ptm` do pacote (TSSDANFEII, TSSDANFEIII, ENGXFUNM) e obrigatorio e vai no
RPO padrao (ver `ambiente.md`). Copias proprias do DANFE precisam receber o
merge.
(confirmado, 11/2026, pacote 30540915 aplicado em producao)

## Destinatario com loja de entrega: `MV_NFEDEST`

Com `MV_NFEDEST = .F.` e entrega em outra loja, o `nfesefaz.prw` monta o `<dest>`
com a loja de entrega; loja sem CNPJ gera `<dest>` sem CNPJ/CPF. Com `.T.`, o
destinatario e a loja principal.
(provisorio, 10/2026, leitura do nfesefaz.prw; so o caso dentro do estado foi autorizado em teste)
