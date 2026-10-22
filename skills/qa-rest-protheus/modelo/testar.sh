#!/usr/bin/env bash
# MODELO - copie para <projeto>/Testes/testar.sh e troque NOME.
# Roda a collection com o Newman e grava o relatorio em Testes/relatorios/.
#
# Uso:
#   Testes/testar.sh                          todas as pastas
#   Testes/testar.sh "04 Pedidos"             so uma pasta (pode passar varias)
#   Testes/testar.sh "04 Pedidos" -- --bail   opcoes extras do newman depois de --
#
# A URL, o usuario e a senha ficam em Testes/${NOME}.local.postman_environment.json, fora do git
# (criado a partir de ${NOME}.exemplo.postman_environment.json).
# Rodando so uma pasta, os requests que dependem de dado de outra pasta sao pulados.

set -e
NOME=meuprojeto   # prefixo dos arquivos da collection e do environment
DIR=$(cd "$(dirname "$0")" && pwd)
AMBIENTE="$DIR/${NOME}.local.postman_environment.json"

if [ ! -f "$AMBIENTE" ]; then
	echo "Falta $AMBIENTE: copie ${NOME}.exemplo.postman_environment.json e preencha usuario e senha."
	exit 1
fi

pastas=()
while [ $# -gt 0 ] && [ "$1" != "--" ]; do
	pastas+=(--folder "$1")
	shift
done
[ "$1" = "--" ] && shift

mkdir -p "$DIR/relatorios"
quando=$(date +%Y%m%d-%H%M%S)

newman run "$DIR/${NOME}.postman_collection.json" \
	--environment "$AMBIENTE" \
	"${pastas[@]}" \
	--timeout-request 60000 \
	--reporters cli,htmlextra,json \
	--reporter-htmlextra-export "$DIR/relatorios/$quando.html" \
	--reporter-htmlextra-title "${NOME} - testes $quando" \
	--reporter-htmlextra-skipSensitiveData \
	--reporter-json-export "$DIR/relatorios/ultimo.json" \
	"$@" || resultado=$?

# O reporter json grava a senha em texto puro (o skipSensitiveData so vale para o htmlextra):
# tira a senha do environment e o auth e o header Authorization de cada request.
[ -f "$DIR/relatorios/ultimo.json" ] && node -e '
const fs = require("fs");
const arq = process.argv[1];
const r = JSON.parse(fs.readFileSync(arq, "utf8"));
for (const v of (r.environment && r.environment.values) || []) if (v.key === "senha") v.value = "***";
for (const e of (r.run && r.run.executions) || []) {
	delete e.request.auth;
	e.request.header = (e.request.header || []).filter(h => String(h.key).toLowerCase() !== "authorization");
}
fs.writeFileSync(arq, JSON.stringify(r));
' "$DIR/relatorios/ultimo.json"

exit ${resultado:-0}
