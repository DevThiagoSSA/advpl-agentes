---
name: qa-rest-protheus
description: Metodo de QA para APIs REST do Protheus (TLPP/AdvPL) com bateria automatizada no Postman/Newman - estrutura de testes do projeto, validacoes gerais de formato TOTVS, o que testar em cada endpoint, como rodar e como ler o relatorio. Use ao testar ou criar testes de endpoint REST do Protheus, ou ao montar a bateria de testes de um projeto REST novo.
---

# QA de REST no Protheus

## Estrutura de testes do projeto

```
Testes/
  gerar-collection.mjs                     fonte da verdade dos testes (edite aqui)
  <nome>.postman_collection.json           gerada: node Testes/gerar-collection.mjs
  testar.sh                                roda no Newman; "testar.sh '04 Pedidos'" roda uma pasta
  <nome>.exemplo.postman_environment.json  modelo do environment (versionado, sem senha)
  <nome>.local.postman_environment.json    URL, usuario, senha, tenantId (FORA do git)
  relatorios/ultimo.json                   request e resposta de cada chamada da ultima execucao
```

Projeto sem bateria: copie `modelo/gerar-collection.mjs` e `modelo/testar.sh`
deste diretorio para `Testes/`, ajuste a configuracao no topo de cada um e crie
o environment de exemplo. Precisa de `newman` e do reporter `htmlextra`
(`npm i -g newman newman-reporter-htmlextra`).

Nunca edite a collection gerada nem coloque senha em arquivo versionado.

## Validacoes gerais (`[geral]`, rodam em toda resposta)

Ja estao no modelo, no script de teste da collection:
- tempo de resposta abaixo do limite (`tempoMaximoMs`);
- resposta em JSON (exceto 401, que vem do servidor REST);
- erro no formato TOTVS `{ code, message, detailedMessage }` com `code` = status;
- lista no formato TOTVS `{ items, hasNext, remainingRecords }`;
- textos sem espaco a direita (campo de tamanho fixo sem trim);
- datas em `AAAA-MM-DD`;
- acentos em UTF-8 (sem `U+FFFD` e sem `Ã§`/`Ã£` de dupla codificacao);
- campos numericos como numero, e `valor*` com no maximo `casasValor` casas.

## O que testar em cada endpoint

| Tipo | Testes |
| --- | --- |
| lista | status 200, campos do contrato, `pageSize` respeitado, cada filtro (todos os itens batem), ordenacao, pagina 1 x pagina 2 sem repetir, `pageSize` acima do maximo |
| detalhe | campos do contrato, itens, encadeado com a lista (pega o numero de um item da lista) |
| resumo/agrupamento | soma dos grupos = total (so quando todos vieram na mesma pagina) |
| coerencia | o mesmo numero por dois caminhos (quantidade da lista = quantidade do resumo) |
| erro | parametro obrigatorio faltando (400 citando o parametro), registro inexistente (404), data/numero invalido (400) |
| seguranca | busca com aspas (`D'AGUA`) e tentativa de SQL injection (`' OR '1'='1`) |

Padroes do modelo:
- `salva(...)` guarda um valor de um request para o seguinte usar
  (encadeamento); `exige(...)` no pre-request pula o request quando nao ha valor
  (base sem dado), em vez de falhar.
- `comItens`: testes que olham os itens ficam como pulados com lista vazia.
- Teste pulado **nao e aprovacao**: no relatorio, diga o que faltou na base.

## Rodar e ler o resultado

```bash
node Testes/gerar-collection.mjs     # sempre depois de mudar os testes
Testes/testar.sh                     # tudo
Testes/testar.sh "01 Cadastros"      # so uma pasta
```

Para ver se os requests novos rodaram com dado de verdade:

```bash
python3 - <<'PY'
import json
r = json.load(open("Testes/relatorios/ultimo.json"))
for e in r["run"]["executions"]:
    resp = e.get("response", {})
    itens = "?"
    if resp.get("stream"):
        try: itens = len(json.loads(bytes(resp["stream"]["data"]).decode()).get("items", []))
        except Exception: pass
    falhas = [a["assertion"] for a in e.get("assertions", []) if a.get("error")]
    pulados = sum(1 for a in e.get("assertions", []) if a.get("skipped"))
    print(f'{e["item"]["name"]:40} {resp.get("code")} itens={itens} pulados={pulados} falhas={falhas}')
PY
```

## Seguranca

- So o ambiente de teste que o projeto aponta. Nunca producao.
- API so de consulta (GET): pode rodar a vontade. Endpoint que grava (POST/PUT,
  ExecAuto): so com autorizacao explicita, numa base de teste, e com limpeza dos
  registros criados.
- O reporter json do Newman grava a senha em texto puro no `ultimo.json`
  (`environment.values`, `request.auth` e o header `Authorization: Basic` de cada
  execucao); o `--reporter-htmlextra-skipSensitiveData` so vale para o HTML. O
  `modelo/testar.sh` limpa esses campos depois do newman, sem perder o codigo de
  saida; projeto com `testar.sh` antigo precisa da mesma limpeza. Nao guarde
  copia do `ultimo.json` sem limpar.
  (confirmado, 10/2026, senha em todas as execucoes do relatorio antes da limpeza)
