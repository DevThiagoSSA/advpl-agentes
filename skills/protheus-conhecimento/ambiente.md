# Ambiente, RPO e subida em producao

## RPO custom separado do padrao

O `appserver.ini` pode ter `RPOCustom=<caminho>\custom_app.rpo`: os fontes do
cliente compilam nele, e o RPO padrao (`tttm120.rpo` etc.) fica no `SourcePath`.
- Backup antes de compilar fonte do cliente: so o `custom_app.rpo`.
- Patch `.ptm` de fonte padrao vai no RPO padrao: o backup tem de incluir esse
  RPO tambem.
- Nao copie a pasta `apo` inteira: costuma ter backups, compilacao e Smart View
  com dezenas de RPOs de GB.
- Derive caminhos do `appserver.ini`, nao do nome que "deveria" ser.
(confirmado, 11/2026, servidor de producao de cliente)

## Patch: "Resources in patch older than RPO"

Pacote de correcao TOTVS pode trazer recurso mais antigo que o do RPO. A TOTVS
orienta aplicar com "Apply old files". Anote no Output do TDS qual recurso mais
antigo foi sobrescrito: e o primeiro suspeito se algo quebrar depois.
(confirmado, 12/2026, pacote emergencial de DANFE aplicado em producao)

## Inspetor de Objetos: a data e a do arquivo-fonte

A coluna Date do Inspetor de Objetos (TDS) mostra a data de modificacao do
**arquivo-fonte** quando foi compilado, nao a hora da compilacao. `cp -p` preserva
o mtime antigo. Para confirmar que a versao nova entrou, altere algo no fonte
(ex.: um espaco num comentario) antes de compilar, ou compare com o `ls -l` do
arquivo antes de concluir que "nao entrou".
(confirmado, 11/2026, subida em producao)

## RPO de teste desatualizado

O RPO do ambiente de teste pode ter versoes antigas de fontes que nao foram
mexidas na tarefa. Sinais: o debug para em linhas que nao batem com o fonte, ou um
fonte "estranho" se comporta como antes de uma correcao. Ja aconteceu de uma
trava "nao enviar e-mail fora de producao" nao estar no RPO de teste e o teste
mandar e-mail real. Antes de testar algo com efeito externo (e-mail, NF-e,
integracao), confira no Inspetor a data dos fontes envolvidos.
(confirmado, 11/2026, ambiente de teste de cliente)

## Subida: ordem dos servicos e conflito de porta

- Pare conexoes, REST, 4XML, Schedule e Broker; License Server, DBAccess e TSS
  ficam no ar. Compile por uma conexao do ambiente de producao (o servico de
  compilacao pode atender outro ambiente).
- `error 10048` ao subir um servico: outra instancia (ex.: WebApp de uma conexao)
  pegou a porta do WebMonitor dele, que esta na faixa dinamica do Windows. Subir
  4XML e REST **antes** das conexoes evitou o problema; a solucao definitiva e
  excluir as portas fixas da faixa dinamica
  (`netsh int ipv4 add excludedportrange`).
- `Stop-Service` com "Nao e possivel abrir o servico": PowerShell sem
  elevacao (titulo sem "Administrador:").
(confirmado, 11/2026, subidas em producao de cliente)

## WebAgent no macOS

O WebApp conecta no WebAgent por `wss://127.0.0.1:<porta>/agent` (padrao 21021).
Agente sem TLS da "Falha ao conectar com o WebAgent!". A versao 1.1.1 para Mac
veio sem os certificados (`totvs_certificate*.crt/.pem` em `Contents/MacOS`) e sobe
so `ws://`; a 1.0.25 traz os certificados. Teste com
`echo | openssl s_client -connect 127.0.0.1:21021`.
- A porta fica no localStorage do navegador (pode nao ser a 21021); o agente
  escuta uma por vez. Suba ja na porta certa:
  `open -a /Applications/web-agent.app --args --port <porta>`.
- DMG recebido por app em sandbox (ex.: WhatsApp) fica em quarentena e o `open`
  falha com `-10810`: `xattr -dr com.apple.quarantine /Applications/web-agent.app`.
(confirmado, 11/2026, Mac Apple Silicon)

## License Server

- A porta do `[LICENSESERVER]` (ex.: 5555) e protocolo binario dos AppServers:
  nao abre no navegador. O monitor web e a secao `[WEBAPP]` com
  `LastMainProg=TOTVSLSMONITOR`.
- AppServers apontam com `[LICENSECLIENT] Server/Port`.
(confirmado, 10/2026, appserver.ini de cliente)
