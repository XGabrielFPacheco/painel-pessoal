# Painel Pessoal

Hub em HTML para controle pessoal: finanças, carreira, agenda e projetos.
Não precisa de servidor. Abra o `index.html` no navegador.

---

## Estrutura

```
GABRIEL IA/
 ├── index.html                     ← Hub: menu lateral, abas, tema claro/escuro
 ├── shared/
 │    ├── style.css                 ← cores, cards, botões (usado por todos)
 │    └── storage.js                ← salvar/ler dados (localStorage) + tema
 └── modulos/
      ├── inicio.html               ← painel de resumo
      ├── financas.html             ← Finanças: abas Pessoal e Família
      ├── objetivos-financeiros.html← Finanças: aba Objetivos
      ├── investimentos.html        ← Investimentos: aba Leilão de imóveis
      ├── construcao.html           ← Investimentos: aba Construção (casas populares)
      ├── fazenda.html              ← Investimentos: aba Fazenda (controle do rebanho)
      ├── renda-variavel.html       ← Investimentos: aba Renda variável
      ├── dados/leilao-seed.js      ← dados iniciais importados da planilha de leilão
      ├── carreira.html             ← (em construção)
      ├── agenda.html               ← (em construção)
      ├── projetos.html             ← (em construção)
      └── config.html               ← backup (exportar/importar JSON)
```

## Como adicionar uma nova aba

1. Crie o arquivo em `modulos/`. No `<head>`, inclua:
   ```html
   <link rel="stylesheet" href="../shared/style.css">
   <script src="../shared/storage.js"></script>
   ```
2. Adicione uma linha na lista `MODULOS` do `index.html`:
   ```js
   { id: "habitos", nome: "Hábitos", icone: "✅", arquivo: "modulos/habitos.html" },
   ```

Para salvar dados num módulo, use `Store.get("chave", padrao)` e `Store.set("chave", valor)`.

Para navegar a partir de um módulo:
```js
parent.postMessage({ tipo: "navegar", id: "financas", arquivo: "modulos/objetivos-financeiros.html" }, "*")
```
O campo `arquivo` é opcional e abre uma página interna do módulo.

---

## Funcionalidades

### 🏠 Início
- Saudação e data.
- Card **Saldo do mês** (finanças pessoais).
- Card **Objetivos financeiros**: percentual geral e o objetivo mais próximo de concluir.
- Cards de atalho para Agenda, Carreira e Projetos (ainda sem dados).

### 💰 Finanças: abas Pessoal e Família
As duas abas têm as mesmas funções. Os dados de cada uma ficam separados.

- **Resumo em uma linha:**
  - Saldo do mês anterior (acumulado)
  - Receitas e Despesas
  - **Saldo final** (anterior + receitas − despesas)
  - Fatura do cartão
  - **Orçamento usado**
- **Navegação por mês** com as setas ‹ ›.
- **Receitas fixas:** você só preenche o valor do mês. A aba Pessoal já vem com o SALÁRIO.
- **Despesas fixas:**
  - Você só preenche o valor do mês.
  - Tem uma caixa **✔ pago** em cada item.
  - O rodapé mostra quanto falta pagar e quanto já foi pago.
  - O **Disponível para gastos** é calculado automaticamente.
- **Copiar valores do mês anterior**: preenche os campos vazios. Todas as despesas começam como não pagas.
- **Fatura do cartão**: importa arquivos **CSV ou OFX**, um por cartão.
  - O card mostra só o total. Ao clicar, aparece o total de cada cartão e os gastos por categoria.
  - Os gastos são categorizados automaticamente. Ao corrigir a categoria de um gasto, os outros com o mesmo nome mudam juntos.
  - É possível substituir ou excluir a fatura de um cartão sem mexer nos outros, e há aviso de fatura duplicada.
  - Cada cartão vira um lançamento separado, como "💳 Fatura Nubank".
- **Lançamentos avulsos** com filtro por Todos, Receitas ou Despesas.
- **Gastos por categoria**, com **orçamento mensal** por categoria (avisa quando estoura).
- **🎯 Guardar para meus objetivos** (só na aba Pessoal):
  - O valor digitado vira uma despesa do mês na categoria Investimentos.
  - O mesmo valor entra como aporte no objetivo.

**Despesas fixas cadastradas (Pessoal):**
- ALUGUEL, ENERGIA, INTERNET, ÁGUA, FIES, VIVO
- SEGURO no cartão Porto, EMPRÉSTIMO SEGU EMPRE, SEGURO EMP (deixar inv), Empréstimo MÚTUA
- Investimentos, Aposentadoria (manter), Reserva (até R$ 5.000,00)

### 🎯 Finanças: aba Objetivos
- Cada objetivo tem ícone, nome, meta, valor já guardado e prazo (opcional).
- A barra de progresso mostra o percentual concluído e quanto falta.
- O valor **"Guarde R$ X/mês"** é calculado pelo prazo, e o card mostra quanto já foi guardado no mês atual.
- Botões **➕ Guardar** e **➖ Retirar**, histórico das movimentações, editar e excluir.
- Resumo no topo: total guardado, falta juntar, quanto guardar por mês e objetivos concluídos.

### 📈 Investimentos: aba Leilão de imóveis
Começou com os 32 imóveis da planilha `LEILÃO DE IMÓVEL.xlsx`. O arquivo `dados/leilao-seed.js` é carregado só na primeira abertura; depois, os dados ficam salvos no navegador.

- **Resumo:** em análise, viáveis (custo ≤ meta), próximo leilão, vendidos e lucro realizado.
- **Tabela de imóveis:**
  - Filtros por status: Ativos, Em análise, Viáveis, Disponível, Arrematados, Vendidos, Descartados, Todos.
  - Busca por nome, cidade, edital ou observação.
  - Ordenação ao clicar no título da coluna.
  - Colunas: lance base, mercado, custo total e **% do mercado** com cor: 🟢 até a meta, 🟡 até 15 pontos acima, 🔴 acima disso.
  - Débitos com 3 indicadores (condominiais, tributários e processo judicial): 🔴 tem dívida, 🟢 não tem, ⚪ não verificado.
- **Próximos leilões:** contagem regressiva, em vermelho quando falta 7 dias ou menos.
- **Ficha do imóvel** (abre ao clicar numa linha):
  - Seções: Identificação, Condições do edital, Leilão (1º e 2º), Análise de custos, Consulta de débitos, Aluguel, Venda e Observações.
  - **Painel de cálculo** que se atualiza enquanto você digita:
    - Lance = proposta; se estiver vazia, o valor do 2º leilão; se também estiver vazio, o do 1º.
    - **Custo total** = lance + débitos + despesas do leilão + desocupação + reforma.
    - **% do mercado** = custo total ÷ valor de mercado. É a "1ª análise" da planilha.
    - Lucro estimado e retorno sobre o custo.
    - 🎯 **Lance máximo** para o custo ficar dentro da meta.
    - **2ª análise:** aluguel − parcela, com e sem condomínio, e rentabilidade mensal.
    - **Lucro realizado** quando o valor vendido é informado.
- **⚙ Parâmetros:**
  - Meta de custo, padrão 70% do mercado.
  - Percentuais usados quando os campos de despesa estão vazios: leilão 10%, desocupação 5% e reforma 10% do lance. Esses valores aparecem marcados como "est.".
- **Status:** Em análise, Viável, Disponível, Descartado, Arrematado, Vendido.

### 🏗️ Investimentos: aba Construção
Gestão de casas populares, do estudo de viabilidade até a venda. Uma ficha por obra.

- **Vistas:** 🏗️ Obras, 📏 Tabela CUB e 📦 Materiais.
- **📦 Materiais (lista padrão, vale para todas as obras):** já vem com a lista de cada uma das 11 etapas, com **quantidade sugerida e unidade** para uma casa de ~50 m² (são referência: ajuste à sua realidade). Dá para incluir, renomear, remover, reordenar, marcar como crítico, restaurar o padrão e criar listas para etapas com outro nome (o nome precisa ser igual ao da etapa na obra).
- **Materiais da obra:** na ficha (🚧 Acompanhamento → 📦 Materiais da obra por etapa) ou no painel inicial ("+ material só nesta obra"). Cada material tem **quantidade e unidade editáveis nesta obra** (o valor sugerido continua visível quando você muda). Inclui material com quantidade, unidade e crítico, esconde um item padrão que não se aplica (com ↺ para voltar) e marca o que já tem na obra. Cada item mostra a origem: padrão, orçamento ou só desta obra.
- **Resumo:** obras em andamento e em estudo, capital aplicado, quanto falta gastar, lucro previsto (margem média) e lucro realizado.
- **Status:** Estudo de viabilidade, Planejamento, Em obra, Concluída, À venda, Vendida, Descartada.
- **Painel inicial (abaixo do resumo):**
  - **🚧 Em execução agora:** por obra, as etapas em andamento ou pausadas, com % pronto, dias até o fim previsto (ou atraso), responsável e a próxima etapa. Sem etapa em andamento, mostra a próxima a começar.
  - **🧾 A pagar esta semana:** contas não pagas que vencem até domingo, com as vencidas em vermelho; total, botão ✔ pagar e o que fica para depois.
  - **📦 Materiais que não podem faltar:** lista padrão por etapa (os críticos param o serviço) mais os itens de material do orçamento da etapa. Tem caixa para marcar o que já está na obra e uma prévia "comprar com antecedência" para a próxima etapa.
- **Cards:**
  - Estudos mostram o veredito (✅ Viável, ⚠️ Atenção, ⛔ Inviável), o custo, a venda e o lucro.
  - Obras mostram o avanço físico com a marca do previsto para hoje, o orçamento usado, a etapa atual e alertas: atraso, etapa fora do prazo, gasto à frente do avanço, estouro acima da contingência e contas a pagar.

**📏 Tabela CUB:** valores por UF, região, padrão (R1-B, PIS, R1-N...) e mês de referência, com variação sobre o valor anterior e histórico. Já vem com MT · Nova Xavantina (Sinduscon-MT), R1-B e PIS, sem valor.
- **🔄 Atualizar CUB:** abre a tabela oficial do estado em cub.org.br e você cola o R1-B, o PIS e, se quiser, outros padrões do mês. As obras que usam a região são atualizadas na hora. O valor é aceito com vírgula ou ponto.
- **Aviso de CUB velho** (mais de 2 meses de defasagem) na lista de obras, na tabela e na viabilidade, com o atalho para atualizar.
- Por que não é automático: o site do CUB não permite leitura por outra página (formulário com proteção) e a rede corporativa (GOINFRA) bloqueia o endereço.
- O CUB **não inclui** fundação, terreno, projetos, taxas, ligações, muro nem BDI. Esses itens entram como adicionais.

**Ficha da obra (5 abas + painel lateral):**
- **📋 Dados:** endereço, áreas, cômodos, alvará, prazos reais e venda realizada.
- **🧮 Viabilidade:**
  - Entradas: terreno + ITBI/escritura, projetos, CUB de referência (ou manual), fator de área equivalente, fundação %, BDI %, ligações/muro, contingência %, venda (R$/m² ou total), corretagem, impostos, prazos, custo de oportunidade e margem mínima.
  - Resultados: lucro, margem, retorno ao mês, capital necessário, lucro acima da aplicação, venda mínima, venda de empate, **máximo a pagar no terreno**, quanto a construção pode subir e a **tabela de sensibilidade** (construção −10% a +20% × venda −10% a +10%).
  - Botões: ✅ Aprovar (vira Planejamento e gera o cronograma) ou ⛔ Descartar.
- **📐 Orçamento:**
  - 11 etapas com % padrão; cada etapa começa com a estimativa pelo CUB.
  - Ao incluir itens (material ou mão de obra, un., qtd, valor unitário), o orçamento da etapa passa a ser a soma dos itens.
  - Compara o orçamento com o CUB. O total alimenta a viabilidade.
- **🚧 Acompanhamento:**
  - **⚡ Gerar cronograma**: distribui o prazo da obra pelas etapas, proporcional ao orçamento de cada uma.
  - **Gantt** previsto × real, com a linha de hoje.
  - Por etapa: status, datas previstas e reais, % pronto e responsável. Status, datas e % se ajustam juntos. A obra começa e termina sozinha conforme as etapas.
  - **Diário de obra.**
- **💸 Custos:**
  - Lançamentos com etapa, categoria (material, mão de obra, equipamentos, serviços, taxas, terreno, documentação, outros), fornecedor e vencimento (a pagar).
  - Gráficos: orçado × realizado por etapa, por categoria e desembolso por mês.
  - Filtros por categoria, etapa e a pagar.
  - Gastos de terreno e documentação substituem os valores previstos.
- **Painel lateral:** lucro, veredito, andamento, previsto × projetado, caixa (aplicado, falta, a pagar, contingência restante) e venda.
- **⧉ Duplicar:** cria um novo estudo com os mesmos dados e orçamento.

**Contas:**
- **Avanço físico** = soma do % pronto de cada etapa × peso da etapa no orçamento.
- **Custo projetado** = já gasto + saldo das etapas que ainda não estouraram.
- **Custo de oportunidade:** terreno e documentação rendem pelo prazo total; a obra rende metade do prazo da obra mais o prazo de venda.

**⚙ Parâmetros padrão:**
- Custo/m² sem CUB: R$ 1.900
- ITBI/escritura: 4%
- Fundação: 8%
- BDI: 0%
- Ligações/muro: R$ 8.000
- Contingência: 5%
- Corretagem: 5%
- Impostos: 4%
- Prazo da obra: 6 meses
- Prazo para vender: 3 meses
- Custo de oportunidade: 1% a.m.
- Margem mínima: 20%

### 🌾 Investimentos: aba Fazenda
Controle do rebanho de gado de corte. Aceita mais de uma fazenda, escolhida no seletor do topo.

- **Cotações (informadas à mão):** arroba do boi gordo, arroba da vaca (usada para vacas e novilhas) e bezerro desmamado (R$/cabeça). Aviso ⚠ com mais de 15 dias. Também ficam aqui o rendimento de carcaça (52%), o peso da UA (450 kg) e o custo de oportunidade.
- **📊 Visão geral:**
  - Resumo: patrimônio, rebanho (cabeças e valor), resultado de 12 meses, rentabilidade ao ano sobre o patrimônio (comparada com aplicação) e lotação (UA/ha).
  - A pagar e receber na semana (✔ dá baixa), próximos manejos (30 dias) e **🐂 Atenção no rebanho**: lotes nunca pesados ou sem pesagem há mais de 90 dias, perdendo peso ou com ganho abaixo de 0,3 kg/dia (exceto vacas e touros).
  - Fluxo de caixa de 12 meses e resultado por atividade.
  - Alertas: cotação velha, lotação alta, área de pasto vazia.
- **🐂 Rebanho:**
  - Lotes com categoria, pasto, raça e valor próprio opcional.
  - Movimentações: saldo inicial, compra, venda, nascimento, morte, pesagem e transferência. Quantidade e peso do lote saem delas.
  - Compra e venda com valor viram lançamento no financeiro, pago ou com vencimento. A venda registra o R$/@ obtido.
  - Indicadores: cabeças, valor (peso × rendimento ÷ 15 × arroba; bezerro pelo R$/cab), @/cab, ganho médio diário entre as 2 últimas pesagens, lotação, mortalidade e natalidade de 12 meses, cabeças por categoria.
- **💸 Financeiro:**
  - Receitas e despesas com atividade (Rebanho, Geral, Máquinas), categoria (inclui pastagem: adubo, calcário, sementes de capim), fornecedor/cliente e vencimento.
  - Filtros por período (30 dias, 12 meses, ano atual, tudo), tipo (receita, despesa, a pagar, a receber) e atividade.
  - Despesas por categoria e fluxo de caixa.
- **🏛️ Patrimônio:** terra (área × R$/ha, zero se arrendada), rebanho, benfeitorias, máquinas e veículos. Mostra a composição e a rentabilidade de 12 meses comparada com a aplicação.
- **💉 Manejo:**
  - Agenda com lote, detalhes e repetição a cada N dias. Atrasados em vermelho; próximos 7 dias em amarelo.
  - **📅 Calendário sugerido** de gado de corte no Cerrado: vermifugações na seca, clostridioses, raiva, brucelose, estação de monta, diagnóstico de prenhez, desmama, suplementação e pesagens. Confirmar com o veterinário e o INDEA-MT.

### 📈 Investimentos: aba Renda variável
- Operações de compra e venda (ações, FIIs, ETFs, BDRs, cripto), com taxas. A classe é sugerida pelo ticker.
- **🔄 Cotações automáticas:** brapi.dev para ações, FIIs, ETFs e BDRs (token grátis; Shift+clique no botão para configurar) e Binance para cripto. Mostra a variação do dia e atualiza sozinho ao abrir a aba se passaram 15 min.
- Posição com **preço médio**, cotação editável na tabela, saldo, resultado e % da carteira.
- Resumo: patrimônio, valor investido, resultado não realizado, **lucro realizado** e proventos de 12 meses (yield sobre custo).
- **Alocação por classe** com metas e quanto aportar para chegar nelas.
- Proventos (dividendo, JCP, rendimento) com gráfico mensal. Histórico com filtros, edição e exclusão.

### ⚙️ Configurações
- **Exportar e importar backup em JSON.** Os dados ficam no navegador: exporte com frequência.

---

## Onde os dados ficam (localStorage, prefixo `hub:`)

| Chave | Conteúdo |
|---|---|
| `hub:financas` | Pessoal: `lancamentos`, `fixas`, `orcamento`, `faturas`, `nomesCartoes` |
| `hub:financas-familia` | Família: mesma estrutura |
| `hub:objetivos` | Lista de objetivos e seus `movimentos` |
| `hub:leilao` | Imóveis de leilão (campos da planilha: `v1/d1/h1`, `v2/d2/h2`, `mercado`, `proposta`, `debitos`, `despLeilao`, `despDesoc`, `reforma`, `debCond`, `debTrib`, `processo`, `aluguel`, `condominio`, `parcela`, `vendido`, `obs`...) |
| `hub:obras` | Obras: campos da ficha, `v` (viabilidade), `etapas` (`pct`, `itens`, `status`, `iniPrev/fimPrev`, `iniReal/fimReal`, `pronto`, `resp`), `gastos` (`data`, `etapa`, `cat`, `desc`, `forn`, `valor`, `venc`, `pago`), `diario`, `materiais` (por etapa, o que já tem na obra); em cada etapa: `matExtra` (materiais só desta obra, com `qtd` e `un`), `matQtd` (quantidade ajustada dos padrões) e `matOcultos` (padrões escondidos) |
| `hub:obras-cfg` | Parâmetros padrão da construção e a tabela `cubs` (`uf`, `regiao`, `padrao`, `mes`, `valor`, `hist`) e a biblioteca `materiais` (`{ etapa: [{ nome, crit, qtd, un }] }`) |
| `hub:fazenda` | Fazenda: `fazendas`, `atual`, `lotes`, `movs` (movimentações do rebanho), `lanc` (financeiro), `ativos`, `manejos`, `cfg` (cotações, rendimento, UA, taxa) |
| `hub:fazenda-vista` | Última vista aberta na aba Fazenda |
| `hub:rv` | Renda variável: `ops`, `proventos`, `cotacoes`, `metas` |
| `hub:rv-cot` | Cotação automática: `token` da brapi, `auto`, `ultima` |
| `hub:leilao-cfg` | Parâmetros da análise (`meta`, `leilao`, `desoc`, `reforma`) |
| `hub:tema`, `hub:menuRecolhido` | Preferências da tela |

Marcadores usados nos lançamentos:
- `fixaId`: veio de uma receita ou despesa fixa
- `faturaMes` e `cartaoId`: veio de uma fatura de cartão
- `objetivoId`: aporte para um objetivo
- `pago`: despesa fixa marcada como paga

---

## Pendências e próximas ideias

- [ ] Decidir se Investimentos, Aposentadoria e Reserva saem das despesas fixas e passam a ser guardados só pelo bloco de objetivos, para não contar duas vezes.
- [ ] Marcar o salário como **recebido**.
- [ ] Família: indicar quem pagou cada despesa e a divisão de contas.
- [ ] Card da Família no Início.
- [ ] Despesas recorrentes e contas a pagar com vencimento, ligadas à Agenda.
- [ ] Gráfico de evolução mensal do saldo.
- [ ] Leilão: revisar os imóveis Vendidos sem proposta ou débitos preenchidos, para o lucro realizado ficar real.
- [ ] Renda variável: importar notas de corretagem / extrato da B3.
- [ ] Leilão: card no Início com o próximo leilão.
- [ ] Módulos: **Agenda**, **Carreira**, **Projetos** (Kanban).
- [ ] Sincronizar na nuvem para usar no celular (opcional).

## Online (GitHub Pages + Supabase)

- Site: GitHub Pages, repositório público. Nenhum dado pessoal vai para o código (veja `.gitignore`).
- Dados: tabela `painel_dados` no Supabase (uma linha por chave do `Store`, RLS: cada usuário só vê os próprios dados). O localStorage funciona como cache; as mudanças sobem em 1,5 s, ficam numa fila quando você está offline e são baixadas ao abrir, ao voltar para a aba e a cada 5 min.
- Login: o mesmo e-mail e senha da Festa de Natal (mesmo projeto Supabase).
- Chaves que ficam só no aparelho: `tema`, `menuRecolhido`, `fazenda-vista`, `nuvem-pendentes`, `nuvem-sync`.

### Configuração (uma vez)
1. Supabase → SQL Editor: rode `supabase/painel_schema.sql`.
2. Abra o `index.html` **local** e faça login: os dados deste navegador sobem para a nuvem.
3. Depois disso, abra o endereço do GitHub Pages em qualquer aparelho. No celular, use "Adicionar à tela inicial".

### Novos módulos
- **Treino** (`modulos/treino.html`, chave `treino`): prescrição semanal, sessão do dia com checklist, registro de dor no joelho e cansaço, fases de retorno ao CrossFit e regras.
- **Visão geral dos investimentos** (`modulos/invest-geral.html`): primeira aba de Investimentos; soma Leilão, Construção, Fazenda e Renda variável usando os cálculos de cada aba (carrega as abas escondidas e pede um resumo por postMessage).
- **Projetos** (`modulos/projetos.html`, chave `projetos`): projetos próprios com tarefas, mais a Festa de Natal (`Natal/festa.html`) embutida.
