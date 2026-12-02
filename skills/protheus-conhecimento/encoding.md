# Encoding dos fontes

## Fontes costumam estar em ISO-8859-1 (Latin-1), nao UTF-8

Antes de editar um `.prw`/`.tlpp`, confira com `file <caminho>`.

- Se vier **ISO-8859**, nao use a ferramenta Edit do Claude Code: ela le e grava
  em UTF-8 e reescreve o arquivo **inteiro**, corrompendo todo acento (pode trocar
  bytes por `U+FFFD`, sem volta), mesmo quando a mudanca e so texto ASCII. Ja
  aconteceu de a regravacao reverter silenciosamente uma correcao grande feita
  antes no mesmo arquivo.
- Aplique a mudanca via Python lendo e gravando em Latin-1 e preservando o
  `\r\n`: `open(path, "r", encoding="latin-1", newline="")`, mesmo encoding na
  escrita. Ou `sed`/`perl` em modo binario.
- Depois: `file` deve continuar "ISO-8859", e reabra como Latin-1 para conferir
  que nao sobrou caractere de substituicao.

(confirmado, 09/2026, duas ocorrencias em fontes de cliente)

## Alternativa para projeto novo: ASCII puro + CRLF

Fonte sem nenhum acento (nem em comentario ou mensagem) elimina o problema. Ao
editar, confira que todas as linhas continuam em CRLF (contar `\r\n` contra `\n`
em Python; o `grep` do macOS engana nessa contagem).
(confirmado, 10/2026, projeto de API REST)

## Resposta da API com acento

Texto que sai do banco em Latin-1 e lido como UTF-8 vira `U+FFFD`; UTF-8
codificado duas vezes vira `Ã§`, `Ã£`. Teste automatizado deve procurar esses
dois padroes em toda resposta.
(confirmado, 10/2026, listas do `FWAdapterBaseV2` sairam em UTF-8 correto;
detalhes montados a mao ainda sem teste com acento)

## Busca que pula fonte Latin-1 em silencio

Ferramenta de busca que trata arquivo nao-UTF-8 como binario (ex.: `ugrep -I`, que
pode estar por tras de um `grep` com alias ou funcao de shell) **pula os fontes
Latin-1 com acento sem avisar**. `LC_ALL=C` nao resolve. Antes de dizer que uma
funcao ou mensagem "nao existe no projeto", repita a busca com o grep do sistema
(`command grep -rn`) ou com a ferramenta Grep.
(confirmado, 11/2026, mensagem e User Function em fontes Latin-1 dadas como inexistentes)
