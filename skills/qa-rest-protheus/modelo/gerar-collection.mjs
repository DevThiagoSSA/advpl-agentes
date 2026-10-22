// MODELO - copie para <projeto>/Testes/gerar-collection.mjs e adapte.
// Gera <nome>.postman_collection.json, usada pelo Postman (Import) e pelo Newman (testar.sh).
// Os testes sao mantidos aqui; depois de mudar, gere de novo com: node Testes/gerar-collection.mjs
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const DIR = dirname(fileURLToPath(import.meta.url));

// ---------------------------------------------------------------------------------------------
// Trechos de script reaproveitados nos testes de cada request
// ---------------------------------------------------------------------------------------------

const PRELUDIO = `let corpo = {};
try { corpo = pm.response.json(); } catch (e) {}
const itens = Array.isArray(corpo.items) ? corpo.items : [];
const cv = pm.collectionVariables;
const num = v => Number(v) || 0;
const txt = v => String(v === undefined || v === null ? '' : v).trim();
const semHifen = v => txt(v).replace(/-/g, '');
const tem = k => txt(cv.get(k)) !== '';
const resumo = i => JSON.stringify(i).slice(0, 200);
// Testes que olham os itens ficam como "pulados" quando a lista vem vazia
const comItens = itens.length ? pm.test : pm.test.skip;`;

const status = n => `pm.test('status ${n}', () => pm.response.to.have.status(${n}));`;

const lista = keys => keys.map(k => `'${k}'`).join(', ');

const campos = keys =>
	`comItens('campos do contrato', () => pm.expect(itens[0]).to.include.all.keys(${lista(keys)}));`;

const camposCorpo = keys =>
	`pm.test('campos do contrato', () => pm.expect(corpo).to.include.all.keys(${lista(keys)}));`;

const todos = (nome, cond) =>
	`comItens('${nome}', () => itens.forEach((i, n) => pm.expect(${cond}, 'item ' + n + ': ' + resumo(i)).to.be.true));`;

const maxItens = n => `pm.test('no maximo ${n} itens', () => pm.expect(itens.length).to.be.at.most(${n}));`;

const umItem = `pm.test('exatamente 1 item', () => pm.expect(itens.length).to.eql(1));`;

const ordemDesc = campo =>
	`comItens('ordenado por ${campo}, maior primeiro', () => { for (let n = 1; n < itens.length; n++) pm.expect(num(itens[n - 1].${campo}), 'posicao ' + n).to.be.at.least(num(itens[n].${campo})); });`;

const ordemAsc = campo =>
	`comItens('ordenado por ${campo}, crescente', () => { for (let n = 1; n < itens.length; n++) pm.expect(txt(itens[n - 1].${campo}) <= txt(itens[n].${campo}), 'posicao ' + n).to.be.true; });`;

const ordemDataDesc = campo =>
	`comItens('ordenado por ${campo}, mais recente primeiro', () => { for (let n = 1; n < itens.length; n++) pm.expect(semHifen(itens[n - 1].${campo}) >= semHifen(itens[n].${campo}), 'posicao ' + n).to.be.true; });`;

const noPeriodo = campo =>
	todos(`${campo} dentro do periodo`,
		`semHifen(i.${campo}) >= semHifen(pm.variables.get('dataIni')) && semHifen(i.${campo}) <= semHifen(pm.variables.get('dataFim'))`);

// A soma dos grupos so pode ser comparada quando todos os grupos vieram na mesma pagina
const somaBate = (campo, variavel) =>
	`(itens.length && !corpo.hasNext && tem('${variavel}') ? pm.test : pm.test.skip)('soma de ${campo} bate com o total', () => pm.expect(itens.reduce((s, i) => s + num(i.${campo}), 0)).to.be.closeTo(num(cv.get('${variavel}')), 0.05 + itens.length * 0.005));`;

// Agrupado por cliente: cliente e loja separados, e a chave continua sendo os dois juntos
const clienteSeparado = todos('cliente e loja separados, batendo com a chave',
	`txt(i.cliente) !== '' && txt(i.loja) !== '' && txt(i.chave).startsWith(txt(i.cliente)) && txt(i.chave).endsWith(txt(i.loja))`);

// Detalhe pedido com o numero sem os zeros a esquerda: so roda quando o numero de referencia comeca com zero
const semZeros = (local, cvVar) => `const ref = String(pm.collectionVariables.get('${cvVar}') || '').trim();
if (!/^0+\\d+$/.test(ref)) { pm.execution.skipRequest(); } else { pm.variables.set('${local}', ref.replace(/^0+/, '')); }`;

const confirmacao = (cvVar) => [
	status(200),
	`pm.test('acha o registro completando com zeros', () => pm.expect(txt(corpo.numero)).to.eql(txt(cv.get('${cvVar}'))));`,
	`pm.test('pede confirmacao a IA', () => { pm.expect(corpo.confirmar).to.eql('S'); pm.expect(txt(corpo.mensagemConfirmacao)).to.include(txt(cv.get('${cvVar}'))); });`
];

const semConfirmacao = (envVar) =>
	`(!pm.environment.get('${envVar}') ? pm.test : pm.test.skip)('numero exato nao pede confirmacao', () => { pm.expect(corpo.confirmar).to.eql('N'); pm.expect(corpo.mensagemConfirmacao).to.eql(''); });`;

const salva = (variavel, expr) => `if (itens.length) cv.set('${variavel}', ${expr});`;

const erro = (n, ...trechos) => [
	status(n),
	...trechos.map(t => `pm.test('mensagem cita ${t}', () => pm.expect(txt(corpo.message)).to.include('${t}'));`)
].join('\n');

// Pre-request: usa o valor fixado no environment ou, sem ele, o que um teste anterior guardou.
// Sem nenhum dos dois, o request e pulado em vez de falhar.
const exige = (local, envVar, cvVar) => `const alvo = ${envVar ? `pm.environment.get('${envVar}') || ` : ''}pm.collectionVariables.get('${cvVar}');
if (!alvo) { pm.execution.skipRequest(); } else { pm.variables.set('${local}', alvo); }`;

// Data do Protheus (dDataBase, lida no /status) menos N dias, igual a conta feita no endpoint
const dataMenos = (local, dias) => `const base = pm.collectionVariables.get('dataBase') ? new Date(pm.collectionVariables.get('dataBase') + 'T12:00:00') : new Date();
base.setDate(base.getDate() - ${dias});
pm.variables.set('${local}', base.toISOString().slice(0, 10));`;

// ---------------------------------------------------------------------------------------------
// Montagem dos requests
// ---------------------------------------------------------------------------------------------

const evento = (listen, codigo) => ({ listen, script: { type: 'text/javascript', exec: codigo.split('\n') } });

function req(nome, caminho, query = {}, { testes = [], pre = null, auth = null, descricao = '' } = {}) {
	const q = Object.entries(query).map(([key, value]) => ({ key, value: String(value) }));
	const raw = '{{baseUrl}}' + caminho + (q.length ? '?' + q.map(p => p.key + '=' + p.value).join('&') : '');
	const item = {
		name: nome,
		request: {
			method: 'GET',
			header: [
				{ key: 'tenantId', value: '{{tenantId}}' },
				{ key: 'Accept', value: 'application/json' }
			],
			url: { raw, host: ['{{baseUrl}}'], path: caminho.split('/').filter(Boolean), query: q },
			description: descricao
		},
		event: []
	};
	if (auth) item.request.auth = auth;
	if (pre) item.event.push(evento('prerequest', pre));
	item.event.push(evento('test', [PRELUDIO, ...testes.filter(Boolean)].join('\n')));
	return item;
}

const pasta = (name, item, description = '') => ({ name, description, item });

const PERIODO = { dataIni: '{{dataIni}}', dataFim: '{{dataFim}}' };

// ---------------------------------------------------------------------------------------------
// Configuracao do projeto
// ---------------------------------------------------------------------------------------------

const NOME = 'MeuProjeto';
const ARQUIVO = 'meuprojeto.postman_collection.json';

// Campos de data das respostas (validados como AAAA-MM-DD pelo teste [geral])
const CAMPOS_DATA = ['emissao', 'dataCadastro', 'dataBase'];
// Campos numericos (validados como numero pelo teste [geral])
const CAMPO_NUMERO = '^(valor|quantidade|percentual|preco|saldo)';

// Campos do contrato de cada endpoint
const C_EXEMPLO = ['codigo', 'descricao', 'bloqueado'];

// ---------------------------------------------------------------------------------------------
// 01 Exemplo - um bloco destes por pasta/modulo
// ---------------------------------------------------------------------------------------------

const exemplo = pasta('01 Exemplo', [
	req('Exemplo - lista', '/api/exemplo', { pageSize: 10 }, {
		testes: [status(200), campos(C_EXEMPLO), maxItens(10), salva('exemploCodigo', 'txt(itens[0].codigo)')]
	}),
	req('Exemplo - por codigo', '/api/exemplo', { codigo: '{{exemploCodigo}}' }, {
		// Sem codigo guardado pelo request anterior (base sem dado), o request e pulado
		pre: exige('exemploCodigoAlvo', null, 'exemploCodigo'),
		testes: [status(200), umItem, todos('codigo confere', `txt(i.codigo) === txt(cv.get('exemploCodigo'))`)]
	}),
	req('Exemplo - busca com aspas', '/api/exemplo', { busca: "D'AGUA" }, {
		testes: [status(200)]
	}),
	req('Exemplo - tentativa de SQL injection', '/api/exemplo', { busca: "'%20OR%20'1'%3D'1" }, {
		testes: [status(200), `pm.test('nao devolve a tabela inteira', () => pm.expect(corpo.remainingRecords || 0).to.eql(0));`]
	})
]);

// ---------------------------------------------------------------------------------------------
// Scripts da collection (rodam em todo request)
// ---------------------------------------------------------------------------------------------

const PRE_COLLECTION = `// Periodo padrao: mes corrente, quando o environment nao informa dataIni/dataFim
const doisDigitos = n => String(n).padStart(2, '0');
const formata = d => d.getFullYear() + '-' + doisDigitos(d.getMonth() + 1) + '-' + doisDigitos(d.getDate());
const hoje = new Date();
if (!pm.variables.get('dataIni')) pm.variables.set('dataIni', formata(new Date(hoje.getFullYear(), hoje.getMonth(), 1)));
if (!pm.variables.get('dataFim')) pm.variables.set('dataFim', formata(new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0)));`;

const TESTE_COLLECTION = `// Validacoes de formato que valem para todas as respostas
(() => {
	const codigo = pm.response.code;
	const limite = Number(pm.variables.get('tempoMaximoMs')) || 15000;
	let json = null;

	pm.test('[geral] tempo de resposta abaixo de ' + limite + ' ms', () => pm.expect(pm.response.responseTime).to.be.below(limite));

	// O 401 vem do proprio servidor REST, nao da API, e pode nao ser JSON
	if (codigo === 401) return;

	pm.test('[geral] resposta em JSON', () => { json = pm.response.json(); });
	if (!json) return;

	if (codigo >= 400) {
		pm.test('[geral] erro no formato TOTVS { code, message, detailedMessage }', () => {
			pm.expect(json.code).to.eql(codigo);
			pm.expect(json.message).to.be.a('string').and.not.empty;
			pm.expect(json).to.have.property('detailedMessage');
		});
		return;
	}

	if ('items' in json) {
		pm.test('[geral] lista no formato TOTVS { items, hasNext, remainingRecords }', () => {
			pm.expect(json.items).to.be.an('array');
			pm.expect(json.hasNext).to.be.a('boolean');
			pm.expect(json.remainingRecords).to.be.a('number');
		});
	}

	const CAMPOS_DATA = ${JSON.stringify(CAMPOS_DATA)};
	const CAMPO_NUMERO = new RegExp('${CAMPO_NUMERO}');
	// Casas decimais dos campos valor* (as do SX3 do cliente)
	const casas = Number(pm.variables.get('casasValor') || 2);
	const espacos = [], datas = [], acentos = [], numeros = [], decimais = [];

	(function percorre(v, caminho, chave) {
		if (Array.isArray(v)) return v.forEach((x, n) => percorre(x, caminho + '[' + n + ']', chave));
		if (v && typeof v === 'object') return Object.keys(v).forEach(k => percorre(v[k], caminho ? caminho + '.' + k : k, k));
		if (typeof v === 'string') {
			if (/\\s$/.test(v)) espacos.push(caminho);
			// U+FFFD = byte Latin-1 lido como UTF-8; "Ã§", "Ã£"... = UTF-8 codificado duas vezes
			if (/\\uFFFD|[\\u00C2\\u00C3][\\u0080-\\u00BF]/.test(v)) acentos.push(caminho + ' = ' + v);
		}
		if (CAMPOS_DATA.includes(chave) && v !== '' && !(typeof v === 'string' && /^\\d{4}-\\d{2}-\\d{2}$/.test(v))) datas.push(caminho + ' = ' + JSON.stringify(v));
		if (CAMPO_NUMERO.test(chave) && typeof v !== 'number') numeros.push(caminho + ' = ' + JSON.stringify(v));
		if (/^valor/.test(chave) && typeof v === 'number' && Math.abs(v * Math.pow(10, casas) - Math.round(v * Math.pow(10, casas))) > 1e-6) decimais.push(caminho + ' = ' + v);
	})(json, '', '');

	const amostra = l => l.length + ' campo(s), ex.: ' + l.slice(0, 3).join(' | ');
	pm.test('[geral] textos sem espaco a direita', () => pm.expect(espacos, amostra(espacos)).to.be.empty);
	pm.test('[geral] datas em AAAA-MM-DD', () => pm.expect(datas, amostra(datas)).to.be.empty);
	pm.test('[geral] acentos em UTF-8', () => pm.expect(acentos, amostra(acentos)).to.be.empty);
	pm.test('[geral] valores numericos como numero', () => pm.expect(numeros, amostra(numeros)).to.be.empty);
	pm.test('[geral] valores com no maximo ' + casas + ' casas decimais', () => pm.expect(decimais, amostra(decimais)).to.be.empty);
})();`;

// Variaveis preenchidas durante a execucao (um teste guarda, o seguinte usa)
const ENCADEADAS = ['dataBase', 'exemploCodigo'];

const collection = {
	info: {
		name: NOME,
		description: 'Gerada por Testes/gerar-collection.mjs: altere os testes la, nao no Postman.',
		schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json'
	},
	auth: {
		type: 'basic',
		basic: [
			{ key: 'username', value: '{{usuario}}', type: 'string' },
			{ key: 'password', value: '{{senha}}', type: 'string' }
		]
	},
	event: [evento('prerequest', PRE_COLLECTION), evento('test', TESTE_COLLECTION)],
	variable: ENCADEADAS.map(key => ({ key, value: '' })),
	item: [exemplo]
};

const destino = join(DIR, ARQUIVO);
writeFileSync(destino, JSON.stringify(collection, null, '\t') + '\n');

const total = collection.item.reduce((s, p) => s + p.item.length, 0);
console.log(`${destino}: ${collection.item.length} pastas, ${total} requests`);
