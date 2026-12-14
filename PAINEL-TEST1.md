# test1 → só painel do pesquisador (falando com o repo novo)

O `test1` virou **somente painel**: as rotas do fluxo do participante saíram
(`/`, `/tcle`, `/conclusao` etc. redirecionam para o login do painel). Abrir a URL
do test1 cai em **`/admin`** (login do pesquisador — usuário/senha de hoje, sem mudança).

## Como os dois conversam

| Peça | Repo novo (participante) | test1 (pesquisador) |
|---|---|---|
| Hospedagem | Vercel (projeto novo) | Vercel (projeto `test1`, já existe) |
| Banco | Supabase `pfsvdyvlcfubhhwsfkcb` | mesmo Supabase |
| Função | `make-server-ba772e44` | mesma função (rotas `/admin/*` com HMAC) |
| Contato opt-in | grava em `study_contacts` (tabela separada, sem vínculo) | lê em **Contatos (opt-in)** via rota `/admin/contacts` |

## O que mudou neste pacote (em relação ao test1 atual)
1. `src/app/routes.tsx` — só rotas `/admin/*`; `/` e qualquer outro caminho → `/admin`.
2. `src/app/pages/admin/ContactsAdminPage.tsx` — **nova**: lista nome/e-mail/opt-ins/data,
   com aviso de que não há código/ID (cruzamento impossível). Erro aparece na tela, nunca silêncio.
3. `src/app/utils/api.ts` — `adminApi.contacts()` novo (usa o token admin como as demais).
4. `src/app/components/admin/AdminLayout.tsx` — item **Contatos (opt-in)** no menu.
5. `supabase/functions/server/index.tsx` — rota `GET /admin/contacts` nova (service_role
   só dentro do servidor, protegida pelo middleware HMAC existente). **A mesma alteração
   está no pacote do repo novo** — é um arquivo só, deployado uma vez.

Os arquivos das páginas de estudo continuam no repo, fora das rotas (limpeza posterior).

## Passo a passo (só você, nos painéis)

### 0) Pré-requisito — tabela de contatos
Se ainda não fez: Supabase → SQL Editor → rodar `supabase/study_contacts.sql`
(está no zip do repo novo). Só cria a tabela nova.

### 1) Supabase — deployar a função atualizada (uma vez só)
1. **Edge Functions → `make-server-ba772e44`** → abrir o código.
2. Apague o conteúdo e cole o `supabase/functions/server/index.tsx` **deste pacote**
   (ou o do pacote do repo novo — são idênticos).
3. **Deploy**. Segredos (`ADMIN_USERNAME`/`ADMIN_PASSWORD`/chaves) continuam os mesmos.

### 2) GitHub — atualizar o repo `test1`
Extraia o zip e, no repo `test1` (Upload files), envie/substitua:
- `src/app/routes.tsx`
- `src/app/utils/api.ts`
- `src/app/components/admin/AdminLayout.tsx`
- `src/app/pages/admin/ContactsAdminPage.tsx` (novo)
- `supabase/functions/server/index.tsx`

Commit com mensagem curta, ex.: "Painel: test1 vira só admin + tela de contatos".

### 3) Vercel — projeto `test1` já está conectado ao repo
O deploy roda sozinho após o upload. Abra a URL do test1 → login do painel →
menu lateral **Contatos (opt-in)**. Antes do passo 1 (função), essa tela mostra erro
explícito; depois, lista os contatos (inclui a linha de teste, se existir).

### 4) Conferência rápida
- URL do test1 na raiz `/` → cai no login do painel (não abre mais a página do estudo).
- Login com seu usuário/senha de sempre → Dashboard e demais telas iguais às de hoje.
- **Contatos (opt-in)** → colunas Data, Nome, E-mail, Resumo, Pesquisas futuras.
  Nenhum código/ID de participante aparece — por desenho, não por filtro.

## Pendências (não fazer agora)
- Apagar do repo os arquivos de estudo órfãos (`src/pages/study/*` etc.) na limpeza.
- `src/imports/` (peso herdado do Figma Make) — remover quando nada mais referenciar.
- BAI removido dos dois repos por novo direcionamento (13/12): painel sem dataset/menu de BAI; analytics só com CSS-33, GSE e IGT.

## Atualização 13/12 (v3) — GAD-7 e campos novos

Pacote: `test1-painel-v3.zip` (substitui v2). O servidor desta atualização é o mesmo
arquivo do repo principal (idêntico nos dois pacotes) — deploy uma vez só, incluindo
`supabase/functions/server/kv_store.tsx` (paginação).

- **Menu Escalas → GAD-7** (`/admin/gad7`): dataset novo com escore total e itens; rota
  `GET /admin/gad7` no servidor; link rápido no Dashboard.
- **Dashboard/analytics:** `gad7_total` disponível como variável (grupo Psicométricas)
  e par sugerido **GAD-7 × CSS-33**.
- **Sociodemográfico:** colunas novas **UF (declarada)** (`state_uf`) e **Fora da
  faixa-alvo (26+)** — participantes de 26+ são gravados com a marca para a análise
  respeitar o desenho aprovado 18–25 (ou a emenda, quando houver).
- **IGT — Tentativas:** coluna **Entrada** (`input_type`: mouse/toque) e **Categoria**
  agora preenchidas de fato (`advantageous` calculado no servidor, junto com
  `mouse_hovers`/`hover_switches` por tentativa).

## Atualização 13/12 (v4) - Segurança, Reasseguramento, faixas etárias e proteção de dados brutos

Pacote: `test1-painel-v4.zip` (substitui v3). O servidor em `supabase/functions/server/` é idêntico ao de `cybercondria-novo-repo-v5.zip` (deploy uma única vez em `make-server-ba772e44`).

- **Segredos obrigatórios antes do deploy do servidor:** configure `ADMIN_USERNAME` e `ADMIN_PASSWORD` em **Supabase -> Edge Functions -> Secrets** (removido fallback de usuário fixo no servidor).
- **Exclusão mantida apenas para a fase piloto:** a rota `DELETE /admin/participants/:id` (agora validando UUID e devolvendo erros 500 genéricos) e o botão de lixeira em `TableViewPage.tsx` seguem ativos com aviso explícito de `MODO PILOTO` para limpeza de testes da nova interface. Antes de iniciar a coleta oficial, bloquear esta exclusão para preservar integralmente os registros brutos.
- **CSS-33 e faixas etárias:** coluna corrigida para **"Reasseguramento"** e `ageGroups` no servidor ajustado para `18-25`, `26-34`, `35-44`, `45-54`, `55+` (separando a faixa-alvo aprovada 18 a 25 das demais idades).
- **Aba ρDCCA (`DCCAPanel.tsx`):** aviso metodológico explícito informando que a tabela transversal do painel é apenas exploratória; o ρDCCA inferencial definitivo da dissertação é calculado exclusivamente em nível intraindividual sobre as 100 escolhas do IGT.
- **Limpeza:** removida a pasta `src/imports/` e `public/termos/` desatualizados.

## Atualização 14/12 (v5) - Rastreio de compartilhamento (Link x Imagem) e limpeza do painel

Pacote: `test1-painel-v5.zip` (substitui v4). Servidor sincronizado em `supabase/functions/server/index.tsx` com `cybercondria-novo-repo-v8.zip`.

- **Compartilhamento na conclusão:** nova rota `POST /study/share/:id` registrando compartilhamentos de link (`link`, `link_fallback`) e imagem PNG (`image`, `image_download`). Em `/admin/metrics`, `shareStats` restringe percentuais e médias estritamente aos participantes com `status === "completed"` para evitar distorção do denominador.
- **Dashboard e Tabela:** card **Saída de Compartilhamento na Conclusão** em `DashboardPage.tsx` e coluna **Compartilhou** (`Imagem`, `Link`, `Não`) em `TableViewPage.tsx`.
- **Registros de piloto e faixas:** `ageGroupOrder` inclui `<18` quando presente em dados antigos de piloto, e `fora_faixa_alvo` ausente exibe `—` em vez de `Não`.
- **Remoção de código legado:** removidas as páginas de estudo antigas (`TALEPage.tsx`, `TCLEPage.tsx`, `PresentationPage.tsx`, `SociodemographicPage.tsx`, `CSS33Page.tsx`, `GSEPage.tsx`, `IGTPage.tsx`, `CompletionPage.tsx`), `LikertQuestion.tsx`, `StudyLayout.tsx` e `studyApi` não usados no painel (mantido apenas `IGTResultsScreen.tsx` usado por `IGTAdminPage.tsx`).

## Atualização 14/12 (v6) - Camada de leitura da pesquisa, Prontuário, Qualidade e Codebook

Pacote: `test1-painel-v6.zip` (substitui v5). Alterações 100% front-end no painel, sem modificação no servidor Supabase ou no repositório de coleta (`CyberStudyUSP`).

- **Menu reorganizado em 4 blocos (`AdminLayout.tsx`):** `1. Coleta` (Visão da Coleta, Participantes & Prontuários), `2. Entender` (Guia do Estudo, Dicionário de Variáveis, Como Usar nas Análises), `3. Conferir` (Qualidade & Exportar, dados brutos por instrumento e Contatos opt-in) e `4. Analisar` (IGT Desempenho & Curva, Blocos, Tentativas), com ícones `lucide-react` e badge vivo de status do backend no cabeçalho.
- **Nova entrada após login (`AdminLoginPage.tsx` -> `/admin/guia`):** abre direto no **Guia do Estudo** (`StudyGuidePage.tsx`), explicando construtos, fluxo real de 6 etapas, regras não visíveis na coleta (faixa 18-25 vs coorte 26+, código com hash e sufixo de 2 dígitos, blocos do IGT) e boas práticas operacionais.
- **Dicionário de Variáveis (`DictionaryPage.tsx` e `studyGuideData.ts`):** codebook pesquisável com escala, faixa válida, subescalas da CSS-33 (0-4 por item, soma 0-132, 5 itens fora das 5 subescalas), regras do GAD-7 (`>= 10` é rastreio de atenção, não diagnóstico) e exportação em `.csv` ou `.md`.
- **Qualidade, Presets de Exportação e Bandeiras não destrutivas (`QualityExportPage.tsx`, `researchFlags.ts`):** funil das 6 etapas, flags (`flag_tcle`, `flag_idade_18_25`, `flag_26_plus`, `flag_escalas_completas`, `flag_igt_100`, `flag_atencao_ok`, `flag_elegivel_analise`), presets `participantes_largo.csv`, `escalas_itens.csv`, `igt_tentativas.csv` e `contatos_optin.csv` (IP/UA excluídos por padrão) e carimbo da última exportação.
- **Prontuário individual (`ParticipantDossierPage.tsx`) e Curva Verde x Vermelha (`IGTAdminPage.tsx`):** linha do tempo do participante, escores com notas de leitura, curva `% Vantajosos (C+D)` vs `% Desvantajosos (A+B)` nos 5 blocos, evolução do saldo e tempo de reação mediano.
- **Tabelas e Usabilidade (`TableViewPage.tsx`, `DataTable.tsx`):** ocultação padrão de IP/UA/Geo em Participantes com botão de alternância, filtros rápidos, botão `Abrir` Prontuário e tooltips de explicação nos cabeçalhos.
- **Guia de Análises (`AnalysisGuidePage.tsx`):** ligação pergunta -> variável -> dataset -> cuidados estatísticos (incluindo Ômega de McDonald no JASP e ρDCCA estritamente intraindividual no IGT).
- **Central dedicada Exportar & Serviços (`/admin/exportar` em `ExportCenterPage.tsx` e `exportHelpers.ts`):** pacotes `.zip` em 1 clique formatados por destino (**JASP & jamovi**, **R & RStudio** com `script_inicial_analise.R` incluindo exemplos para `DCCA::rhodcca` e `DFA::rhoDCCA`, **SPSS & Excel PT-BR** com `;` e `1/0`, **OSF/Zenodo/Figshare** anonimizado com trava automática sem IP/UA/contatos), escolha de recorte (`Base completa`, `Elegíveis 18-25`, `Coorte 26+`), prévia das colunas e exportação avulsa customizável.
- **Guias escritos integrados ao IGT (`IGTAdminPage.tsx`, `TableViewPage.tsx`, `AnalysisGuidePage.tsx`):** cartões explicativos detalhando como ler e usar `IGT · Desempenho & Curva` (inspeção visual da curva verde/vermelha e Prontuário), `IGT · Blocos` (`net_total` e `net1..net5` para LMM/Friedman) e `IGT · Tentativas` (série de 100 linhas para `ρDCCA` intraindividual e TR).
- **Módulo intraindividual `IGT · ρDCCA & DPCCA` (`/admin/igt-dcca` em `IGTDCCAPage.tsx` e `dccaMath.ts`):** calcula no navegador `ρDCCA` (2 séries, Zebende 2011) e `DPCCA` parcial (removendo 3ª série Z por inversão matricial 3x3, Yuan et al., 2015) para cada participante em `s = 4..25`, com gráficos de curva média/individual, correlação exploratória com CSS-33/GSE e exportação dedicada em CSV (`dcca_intraindividual_resultados_*.csv`) + pacote `.zip` com script R (`DCCA`/`DFA`) e script Python (`script_dpcca_python.py`).
- **Manuais das Escalas ancorados na literatura primária (`/admin/manuais` em `ScaleManualsPage.tsx` e `scaleManualsData.ts`):** fichas completas de `CSS-33`, `GAD-7`, `GSE` e `IGT` com descrição, tempo, estrutura, pontuação/cutoffs validados (Moreno et al., 2016; Silva et al., 2023; Spitzer et al., 2006; McElroy & Shevlin, 2014; Bajcar et al., 2019; McElroy et al., 2019; da Silva et al., 2016; Schwarzer & Jerusalem, 1995; Bechara et al., 1994), dados extraídos e alertas explícitos de reconciliação (subescalas/itens reversos 9, 28, 33 da CSS-33 e citação da GSE).
- **Escores CSS-33 fiéis à literatura na exportação (`exportHelpers.ts` e `studyGuideData.ts`):** `participantes_largo.csv` passa a calcular automaticamente `css33_total_reverso` (invertendo 9, 28, 33 como `4 - item`), `css30_sem_mistrust`, `css12_total` e as 5 subescalas originais de McElroy & Shevlin (2014) / Bajcar et al. (2019) (`css_excess_orig`, `css_compulsion_orig`, `css_distress_orig`, `css_reassurance_orig`, `css_mistrust_orig_rev`) a partir dos 33 itens brutos, sem alterar o banco Supabase.
- **Exclusão piloto:** `DELETE /admin/participants/:id` e botão `MODO PILOTO` permanecem ativos apenas até o fechamento da bateria de testes; bloquear antes de abrir a coleta oficial.
