# Como testar o app

> Atualizado em 2026-10-24. Cobre as etapas 2, 4 e 5 da v2 e a tela do mapa (com dados de demonstração).
> O que ainda falta validar está em [`pendencias.md`](pendencias.md).

## 1. Subir o ambiente

Três peças, cada uma no seu terminal:

| Peça | Onde | Comando |
|---|---|---|
| Banco (Postgres + PostGIS) | `PhytoraAPI/` | `npm run db:up` (Docker Desktop aberto). Primeira vez: `npm run migrate && npm run seed` |
| API | `PhytoraAPI/` | `npm run dev`. O `.env` precisa de `JWT_SECRET` e de `PYTHON_CMD` apontando para o Python do `.venv` (ex: `./.venv/Scripts/python.exe`) |
| App (Metro) | `Phytora/` | `npm run start:go` e, no terminal, `a` para abrir no emulador |

- **Sempre `start:go`**, nunca `npm start`: como o `expo-dev-client` está instalado, o `npm start` gera um QR de dev client, que só abre num build próprio (etapa 3, em stand-by) e no celular aparece como "abrir com o Chrome".
- **Endereço da API no app** (`EXPO_PUBLIC_API_URL`): crie `Phytora/.env` a partir do `.env.example`. O nome precisa ser exatamente `.env` (um `phytora.env` é ignorado). Variáveis `EXPO_PUBLIC_*` só são lidas quando o Metro inicia: reinicie depois de mudar.
  - Só emulador: `http://10.0.2.2:3080` (o padrão).
  - Celular físico (e também o emulador): o IP do computador no Wi-Fi, ex: `http://192.168.1.73:3080`.
- **Memória**: emulador, Docker, API e Metro juntos já derrubaram processos nesta máquina. Feche o que não estiver usando.

## 2. Onde rodar

| Aparelho | Situação |
|---|---|
| **Emulador Android** (`Pixel_7_2`, API 35, Google Play) | ✅ Roda o app. **O Google Maps fica em branco** (ver abaixo) |
| **Celular Android** | Deve funcionar: o Expo Go do Android aceita instalar a versão do SDK 56 (expo.dev/go). Precisa da rede liberada (ver abaixo) |
| **iPhone** | ❌ Não abre: o Expo Go da App Store está no **SDK 58** e o projeto no 56; cada Expo Go roda um único SDK, e no iOS não dá para instalar um antigo. Resolver = atualizar o projeto para o SDK 58 (decisão pendente) |

### Problemas conhecidos do ambiente

- **Mapa em branco no emulador.** O app abre e a tela do mapa funciona (filtros, folha, contagens, cartão de proximidade), mas o Google Maps não desenha nem ruas nem marcadores. Um `MapView` puro, sem nenhum código do Phytora, também fica em branco, então o problema é do emulador e não do código. Já descartado: placa de vídeo (renderização por software não mudou nada), rede básica, relógio, proxy e o Avast (o Windows recebe o certificado verdadeiro do Google). **Resolvido em 2026-10-27 com o motor Leaflet** (padrão, `EXPO_PUBLIC_MAPA=leaflet`): o mapa desenha no emulador pelo Expo Go. A causa do Google Maps em branco era a chave do Expo Go recusada pelo Google (`Authorization failure` no logcat); o motor `google` só volta a funcionar num build próprio com chave nossa. Histórico do diagnóstico: o mapa **inicializa** (o logo do Google aparece), mas a requisição de "client parameters" do SDK estoura o tempo (`Failed client parameters RPC response ... REQUEST_TIMEOUT`, no `adb logcat --pid=$(adb shell pidof host.exp.exponent)`), e sem ela nada é desenhado. Já conferido: conta Google no emulador, Play Services atualizado (26.41), DNS fixo com boot a frio, e TCP 443 do emulador abre para `maps.googleapis.com`, `www.googleapis.com` e `clients4.google.com`. Ou seja, a conexão abre e o que falha é o HTTPS por cima dela. Suspeito principal: o **Escudo da Web do Avast** inspecionando o HTTPS que sai do processo do emulador (`qemu-system-x86_64.exe`). A tentar, nesta ordem: desligar o Escudo da Web por 10 min e fazer boot a frio do emulador (se resolver, criar uma exceção para o `qemu-system-x86_64.exe`); um AVD novo com imagem "Google APIs" API 34; um celular Android físico.
- **Celular não alcança o computador.** O Wi-Fi está como rede **Pública** no Windows e não há regra liberando o Node. Para um celular físico: mudar o perfil da rede para **Privada** (Configurações → Rede e Internet → Wi-Fi) e permitir o Node.js quando o Windows perguntar, ou, num PowerShell como administrador:
  ```powershell
  New-NetFirewallRule -DisplayName "Phytora dev (Metro e API)" -Direction Inbound -Action Allow -Protocol TCP -LocalPort 8081,3080 -Profile Private,Public
  ```
  Teste: no navegador do celular, `http://<IP>:3080/culturas` deve mostrar o JSON das culturas.
- **IP errado no QR.** Com placas virtuais (VMware, WSL, Radmin VPN), o Metro pode anunciar o IP errado. Force o do Wi-Fi: `$env:REACT_NATIVE_PACKAGER_HOSTNAME="192.168.1.73"; npm run start:go`.
- **GPS do emulador.** Ajuste em ⋯ → Location (ex: Santa Maria/RS, -29.6842, -53.8069) antes de cadastrar terrenos; a posição padrão é nos EUA e o município sai nulo.

## 3. Testes da API (sem o app)

Roteiros manuais com a extensão REST Client do VS Code, em `PhytoraAPI/scripts/`: `smoke-auth.http`, `smoke-terrenos.http` e `smoke-registros.http` (este precisa de uma foto de folha em `scripts/folha-teste.jpg`). Todos passaram na implementação; o `/infer` deve continuar respondendo `septoria`, 0,6352, com a imagem de referência.

## 4. Roteiros do app

Crie uma conta nova para cada rodada; o banco tem contas dos testes da API.

### Cadastro, conta e Perfil (etapas 2 e 5)
1. Cadastro em duas telas: tentar avançar sem escolher a opção de privacidade → erro; escolher e criar.
2. Perfil mostra nome, email e a chave "Mostrar só o município". Desligar pede confirmação; ligar salva direto.
3. Sair volta para a tela inicial; entrar de novo mantém a escolha.

### Terrenos e culturas (etapa 4)
1. Aba Terrenos vazia mostra o convite.
2. Cadastrar terreno: permissão de localização → "Obtendo localização…" → coordenadas com a precisão → salvar abre o detalhe, com o município certo.
3. Negar a permissão: explicação e botão "Permitir"/"Abrir configurações"; salvar bloqueado.
4. Nome repetido (mesmo em maiúsculas) → erro.
5. Adicionar milho → aviso de que o diagnóstico é só para soja e ícone de folha. Mudar a data → a safra acompanha. Data futura → erro no campo.
6. A mesma cultura ativa duas vezes → erro.
7. Editar cultura; encerrar com data anterior ao plantio → erro; encerrar com hoje → vai para o Histórico.
8. Editar terreno com "Usar minha localização atual" (mude o GPS do emulador para outra cidade antes) → município recalculado.
9. Excluir → confirmação → some da lista; puxar para atualizar funciona. A ordem e o visual da lista estão no roteiro "Aba Terrenos" abaixo.
10. Com a API parada, salvar → erro de conexão, sem travar.

### Diagnóstico salvo (etapa 5)
1. Aba Diagnosticar → "Diagnosticar e salvar" → escolher terreno e soja (outras culturas aparecem desabilitadas).
2. Câmera: aparece a precisão do GPS e a distância até o terreno; enviar → resultado com o selo "Salvo".
3. Galeria: aviso de que usa a localização do terreno.
4. GPS longe do terreno (mude a localização do emulador) → pede confirmação antes de enviar.
5. API parada → a foto continua na tela com "Tentar de novo".
6. No detalhe do terreno, seção "Diagnósticos" → abrir um registro com a foto grande.
7. "Análise rápida (não salva)" continua funcionando.
8. **EXIF**: depois de salvar uma foto, na pasta da API:
   ```
   ./.venv/Scripts/python.exe -c "import glob,os;from PIL import Image;f=max(glob.glob('.runtime/fotos/**/*.jpg',recursive=True),key=os.path.getmtime);print(f,dict(Image.open(f).getexif()))"
   ```
   A saída deve terminar em `{}` (foto sem metadados). Se não, a API precisa limpar o EXIF (decisão Q8 da etapa 5).

### Início (2026-10-28)
A API precisa estar atualizada (rota `GET /registros/meus`). Entre com `demo3@phytora.test` (ponto exato, muitos registros) ou com a sua conta.
1. Depois do login o app abre na aba **Início**, a primeira; a fonte é a Poppins em todas as telas, e a barra de abas é escura com o lima.
2. Topo creme: "PHYTORA", a data e o município do primeiro terreno; a inicial do nome abre o Perfil.
3. **Analisar folha** abre "Diagnosticar" (escolher terreno e cultura); sem terreno, o fluxo oferece o cadastro.
4. Visão geral: % de saudáveis, número com doença, área em hectares (rolar para o lado) e o gráfico de 5 semanas. Se houver inconclusivas no período, uma linha diz quantas ficaram fora das contas.
5. "Na sua região" aparece quando há doença a até 15 km de um terreno com soja nos últimos 7 dias (o mesmo cartão do topo do mapa); tocar abre o mapa no raio do terreno.
6. Histórico: tocar num registro mostra a foto, a data e a hora; tocar de novo fecha. "Ver diagnóstico" abre a tela do registro; "Ver no mapa" troca para a aba Mapa centrada no ponto (conta anônima: mais afastada, o marcador fica no centro do município). Inconclusivos não têm "Ver no mapa".
7. Puxar a tela para baixo atualiza. Conta nova, sem terreno: "Seus números aparecem aqui" com "Cadastrar terreno", e o histórico vazio.

### Aba Terrenos (2026-10-28)
Mesma API e mesmas contas da Início (`demo3` tem dois terrenos com soja e muitos registros).
1. A aba abre sem a barra de título: topo creme com "Seus Terrenos", o botão **Novo** e três totais (hectares, culturas ativas, análises em 30 dias). Os totais da área e das análises batem com a Início, se nenhum terreno foi arquivado.
2. Cada cartão escuro mostra nome, município e área, as culturas, "N análises · X% saudáveis" com a barra (lima = saudável, laranja = doença) e a última análise com a data.
3. O selo aparece um instante depois do resto: "Doença por perto" (laranja) quando o cartão "Na sua região" da Início ou do mapa fala desse terreno, senão "Sem doença por perto". Com a API parada depois de carregar, o selo não aparece (não pode dizer "sem doença" sem saber).
4. Cadastre um terreno só com arroz: selo "Sem diagnóstico", sem barra, e "O diagnóstico por foto ainda é só para soja."; ele vai para o fim da lista.
5. Ordem: o terreno com mais análises com doença nos 30 dias vem primeiro; a lista **não muda de ordem** quando os selos aparecem.
6. Tocar num cartão abre o detalhe do terreno; "Novo" e "Cadastrar outro terreno" abrem o cadastro; voltar do cadastro atualiza a lista. Puxar para baixo atualiza.
7. Conta sem terrenos: sem os totais, "0 terrenos" e o cartão "Nenhum terreno ainda" com "Cadastrar terreno".

### Mapa (etapas 6 e 7, dados da API)
Com o motor padrão (`leaflet`), funciona no emulador e em qualquer aparelho com internet. Os registros vêm da API: rode `npm run demo:registros` no `PhytoraAPI/` (contas `demo1`, `demo2` anônimas e `demo3` com ponto exato, `@phytora.test`, senha = `DEMO_SENHA` do `.env` da API) e entre com uma delas, ou com a sua conta depois de cadastrar um terreno perto de Santa Maria. Para ver a mesma busca no navegador, sem o Google Maps: `PhytoraAPI/scripts/visualizar-busca.html`.
0. Sem o selo "Dados de demonstração"; o título da folha mostra a contagem real da área.
1. Marcadores com cor e letra por doença; saudáveis vazados; anônimos como círculo tracejado no centro do município, com a contagem.
2. Filtros de doença e "Saudáveis"; período 7/14/30 dias na folha.
3. Folha: arrastar entre as três alturas; resumo → lista (recentes primeiro, por distância) → registro.
4. Tocar num registro: linha até o seu terreno mais perto, distância, "ponto exato" ou "só o município", e "Diagnosticar a <terreno>" se ele tiver soja.
5. Cartão de proximidade no topo (terreno com soja perto de Santa Maria) → toque mostra o raio de 15 km.
6. Afastar o mapa → panorama por município; tocar num município aproxima.
7. Desempenho: arrastar o mapa e a folha sem travamentos num celular comum.

### Comentários nas ocorrências (2026-12-05)
API com a migration `cria_comentario` aplicada (`npm run migrate`) e dados de `npm run demo:registros` recentes (o feed só mostra 30 dias: se os dados forem antigos, `npm run demo:limpar` e `npm run demo:registros` de novo). Entre com `demo1@phytora.test` num aparelho; para ver o papel "Autor do registro", entre com `demo3` em outro (ou saia e entre).
1. Abrir uma ocorrência no mapa: abaixo do cartão de localização aparece "Comentários · nenhum ainda" e o cartão "Ninguém comentou ainda…". O campo "Escreva um comentário…" fica fixo no pé da folha, com "0/500 · seu nome não aparece".
2. Tocar no campo: a folha sobe para a altura máxima e o campo fica **logo acima do teclado**, sem ficar escondido.
3. Com o campo vazio ou só com espaços, o botão de enviar fica cinza. Digitar: o contador sobe e para em 500.
4. Enviar: o comentário aparece com o selo neutro "Você · Produtor" e "hoje às HH:MM"; o campo se limpa.
5. Lixeira → "Excluir este comentário?" na própria linha → **Cancelar** (nada muda) → lixeira de novo → **Excluir** (some; volta o estado vazio).
6. Comentar de novo, tocar em Voltar: a linha da ocorrência na lista mostra a pílula com o balão e o número.
7. Com a conta `demo3`, abrir uma ocorrência **dela** e comentar: selo lima "Você · Autor do registro". Na conta `demo1`, o mesmo comentário aparece como "Autor do registro", sem lixeira.
8. Sem internet (modo avião), enviar: aparece a mensagem de erro acima do campo e **o texto digitado continua lá**.
9. Folhas saudáveis (filtro "Saudáveis" ligado) também aceitam comentários.

### Resultado do diagnóstico (redesenho, 2026-12-05)
Topo creme com a foto e o veredito, painel verde-escuro embaixo (como a Início).
1. **Salvo com doença**: Diagnosticar → terreno com soja → foto → enviar. Foto da folha no topo, selo do tipo ("Doença fúngica"), nome, "terreno · Soja" e "hoje às HH:MM"; aviso "Salvo e visível no mapa da região, pelo ponto exato / pelo município". Anel lima com o percentual, "Como reconhecer", "O que fazer agora", "O modelo também considerou".
2. **Inconclusivo**: uma foto ruim (desfocada, longe). Título "Inconclusivo", selo "Confiança baixa", anel âmbar, aviso de que não vai para o mapa, "Como tirar uma foto melhor"; botão "Tirar outra foto".
3. **Saudável**: folha sem manchas. Selo "Sem doença", "O que o modelo procurou" e "Continue de olho".
4. **Análise rápida** (sem salvar, pela câmera do convidado): a foto tirada aparece no topo, "Análise rápida · não salva"; botões "Analisar outra foto" e "Voltar para a tela inicial".
5. Voltar (seta) e "Ver no terreno" funcionam; nada fica atrás da barra de status.
