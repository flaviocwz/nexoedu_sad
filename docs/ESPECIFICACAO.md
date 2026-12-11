# NexoEdu — Especificação funcional e técnica

**Versão:** 1.0 · Proposta para implementação acadêmica

## 1. Contexto e propósito
O pitch NexoEdu (páginas 2–4) propõe integração e análise de dados educacionais em escala nacional, identificação de padrões e tendências de desempenho, evasão, retenção e desigualdades, oferecendo informações estratégicas a gestores, instituições, pesquisadores e sociedade. Abrange ensino básico, técnico e superior. Alinha-se ao tema de computação intensiva de dados, análise e mineração de dados indicado no pitch como SBC 2027. A implementação abaixo detalha essa visão; algoritmos, tecnologias, recortes de dados e critérios de aceitação são propostas de projeto, não exigências confirmadas pelo professor ou já presentes no pitch.

## 2. Escopo e decisões apoiadas
O SAD responde: onde estão os indicadores críticos? Quais territórios ou instituições precisam de prioridade? Como essa prioridade muda quando o decisor altera critérios? Quais ações merecem investigação ou planejamento? A decisão final é humana.

**Versão demonstrativa:** cobertura dos três níveis por meio de base sintética agregada, comparações compatíveis, análise temporal, regras explicáveis, ranking e exportação. **Evolução:** dados oficiais verificados (INEP, IBGE, instituições), ETL automatizado, Data Warehouse, Big Data distribuído, controle de acesso real e modelos preditivos validados. Não apresentar estas capacidades futuras como implementadas.

## 3. Perfis
| Perfil | Visão e tarefas |
|---|---|
| Gestor público | Panorama, território, prioridades, cenários e relatórios para planejamento. |
| Instituição de ensino | Indicadores de sua instituição, cursos, permanência e comparações compatíveis. |
| Pesquisador | Séries históricas, metadados, cruzamentos agregados e exportação. |
| Sociedade | Indicadores públicos agregados, território e evolução. |
| Administração (proposto) | Catálogo de fontes, qualidade e configurações demonstrativas. |

Seleção de perfil adapta menu e contexto. Não constitui autenticação ou autorização de produção. Dados são agregados e fictícios nesta versão.

## 4. Requisitos funcionais
| ID | Requisito | Aceitação |
|---|---|---|
| RF01 | Carregar base local | Dados determinísticos disponíveis sem API externa. |
| RF02 | Panorama | KPIs e gráficos recalculados pelos filtros aplicáveis. |
| RF03 | Filtros | Ano, região, UF, município e nível; opções dependentes e limpar filtros. |
| RF04 | Território | Comparar territórios e acessar detalhamento; mapa opcional conforme disponibilidade de geometria confiável. |
| RF05 | Instituições e cursos | Listar, buscar, ordenar e comparar unidades do mesmo nível e período. |
| RF06 | Estudantes | Mostrar perfis agregados, matrículas e permanência, sem identificação individual. |
| RF07 | Indicadores | Evasão, retenção, desempenho e evolução com definições por nível. |
| RF08 | Infraestrutura | Comparar disponibilidade de recursos com cobertura informada. |
| RF09 | Inteligência | Detectar indicadores críticos e variações por regras transparentes. |
| RF10 | Simulação | Ajustar pesos, recalcular prioridades, comparar cenários A/B e restaurar padrões. |
| RF11 | Recomendações | Apresentar prioridade, fatores contribuintes, sugestões condicionais e limitações. |
| RF12 | Relatórios | Exportar CSV e prévia imprimível de indicadores ou cenários A/B, com critérios, recorte e origem. |
| RF13 | Perfis | Alterar modo de visualização e escopo demonstrativo. |
| RF14 | Administração | Consultar fontes, qualidade, versão da base e configurações. |
| RF15 | Rastreabilidade | Exibir período, definição, cobertura e fonte de cada indicador. |

## 5. Requisitos não funcionais
- RNF01: desktop prioritário, layout adaptável a 360 px sem perda de funções essenciais; tabelas podem rolar horizontalmente.
- RNF02: filtros e ranking recalculados localmente em até 1 s na base de demonstração, como meta a medir, não desempenho garantido.
- RNF03: navegação por teclado, foco visível, rótulos, contraste adequado e alternativas textuais aos gráficos.
- RNF04: nenhuma informação pessoal real; não registrar dados sensíveis em logs. Segurança e adequação à LGPD de produção exigem avaliação posterior.
- RNF05: funções analíticas independentes da UI; tipos explícitos; componentes reutilizáveis; testes automatizados.
- RNF06: erros, valores ausentes, denominadores zero, estado sem resultados e dados incompatíveis devem ser tratados sem inventar valores.
- RNF07: execução local reproduzível; não depender de CDN ou serviços externos para o fluxo principal.

## 6. Inventário de telas e comportamento
Rotas sugeridas; nomes e composição devem acompanhar as futuras referências PNG.

| Rota | Tela | Elementos e interações |
|---|---|---|
| `/` | Panorama educacional | KPIs, abas por nível, tendências, distribuição de matrículas, alertas e atalhos. |
| `/territorios` | Inteligência territorial | Filtros geográficos, ranking, tabela e mapa se houver geometria local; selecionar território abre detalhes. |
| `/estudantes` | Estudantes | Distribuições agregadas por perfil disponível, permanência e evolução. |
| `/cursos` | Escolas e cursos | Busca, nível, modalidade, ordenação, comparação e detalhes. |
| `/instituicoes` | Instituições | Lista e comparação lado a lado, indicadores, contexto e cobertura. |
| `/infraestrutura` | Infraestrutura | Indicadores de recursos por nível e território, lacunas e comparação. |
| `/indicadores` | Indicadores | Catálogo, séries históricas, evasão, retenção, desempenho, desigualdades. |
| `/inteligencia` | Inteligência e mineração | Alertas por limiares, mudanças temporais, padrões exploratórios e evidências. |
| `/simulador` | Simulação de cenários | Escopo, critérios, pesos, ranking, comparação A/B, reset e exportação. |
| `/recomendacoes` | Central de recomendações | Prioridades, justificativas, sugestões, limitações e vínculo ao cenário. |
| `/relatorios` | Relatórios | Prévia de indicadores por território e de comparação A/B, filtros, impressão e CSV. |
| `/configuracoes` | Administração | Catálogo de fontes, versão, qualidade, perfil e parâmetros demonstrativos. |

Shell: menu lateral, barra superior, identificação de perfil, filtros contextuais, breadcrumb, área de conteúdo e indicação de dados simulados. Busca global opcional; se oferecida, deve pesquisar entidades realmente existentes. Não implementar botão de notificação sem função.

## 7. Modelagem de dados
Granularidade: uma observação por ano, instituição, nível e curso/modalidade quando aplicável. Não misturar totais previamente agregados com registros detalhados. Ensino técnico pode sobrepor educação básica ou superior conforme classificação; a base demonstrativa usará categorias mutuamente exclusivas e explicitará essa simplificação.

| Entidade | Campos mínimos |
|---|---|
| Território | id, região, UF, município, código geográfico opcional |
| Instituição | id, nome fictício, territórioId, rede, níveis atendidos |
| Curso/unidade | id, instituiçãoId, nível, modalidade, nome |
| Observação | id, ano, cursoId, matriculas, baseEvasao, evadidos, baseRetencao, retidos, baseDesempenho, resultadoDesempenho, fonteId |
| Infraestrutura | instituiçãoId, ano, recurso, quantidade, cobertura |
| Fonte | id, título, tipo, período, versão, origem, metodologia, simulada |
| Cenário | id, nome, escopo, critérios, pesos, data, versãoBase |

Valores ausentes são `null`, nunca zero implícito. Usar IDs estáveis. Fixtures sugeridas: cinco regiões, pelo menos dez UFs, municípios e instituições fictícias, três níveis e cinco anos; cobertura parcial identificada, sem alegar representatividade nacional. Perfis agregados opcionais usam tabela separada com denominador e categoria; evitar dupla contagem.

## 8. Indicadores e regras de cálculo
- Matrículas: soma dos registros compatíveis.
- Evasão: soma de evadidos / soma de baseEvasao × 100, em coortes e períodos compatíveis.
- Retenção: soma de retidos / soma de baseRetencao × 100; conceito específico por nível e metodologia.
- Desempenho: média ponderada pela baseDesempenho quando a escala for compatível. Não combinar escalas de avaliações distintas.
- Variação temporal de taxas: diferença em pontos percentuais. Variação relativa de contagens: (atual − anterior)/anterior × 100 se anterior > 0.
- Desigualdade: diferença entre grupos/territórios comparáveis; não inferir causas.
- Validar contagens não negativas, numerador ≤ denominador quando aplicável, unicidade e referências. Mostrar N/D quando o cálculo é impossível.

As taxas são definições operacionais do protótipo; para dados oficiais substituir ou adaptar à metodologia documentada de cada fonte. Não chamar abandono, evasão, reprovação e retenção de sinônimos.

## 9. Motor de apoio à decisão
### 9.1 Fluxo decisório
Inteligência: selecionar escopo e identificar problema → concepção: configurar critérios e alternativas → escolha: calcular e comparar prioridades → implementação: gestor decide fora do sistema e pode exportar o resultado para planejamento. Novos dados permitem reavaliar. O protótipo não executa políticas públicas.

### 9.2 Modelo multicritério inicial
Alternativas: instituições (ou territórios) comparáveis dentro do mesmo nível e período. Critérios iniciais: taxa de evasão E, taxa de retenção R e baixo desempenho D, todos em escala 0–100 e orientados de modo que maior valor represente maior necessidade. D = 100 − desempenho percentual apenas se a escala e o significado forem compatíveis. Pesos padrão propostos: 50, 30, 20.

`P = (wE*E + wR*R + wD*D)/(wE+wR+wD)`.

Pesos não negativos, pelo menos um positivo. Critérios com peso zero são ignorados. Alternativas com indicador ausente em critério ativo não são ranqueadas; mostrar motivo. Ordenar por P decrescente, com desempate estável por identificador e indicação de empate. Pontuação não é probabilidade de evasão. Comparar cenários A/B sobre a mesma base e escopo; destacar mudanças de posição e pontuação. Mostrar contribuição de cada critério `w_i*x_i/somaPesos`. Pesos escolhidos pelo gestor não representam consenso científico.

Exemplo para teste: A=(20,10,30), B=(10,30,20), pesos=(50,30,20) → A=19, B=18. Pesos=(0,100,0) → A=10, B=30. Todos os pesos zero → erro de validação. Dados fictícios.

### 9.3 Inteligência e recomendações
Regras iniciais configuráveis para demonstração: sinalizar taxa de evasão acima de 15% e crescimento anual superior a 3 pontos percentuais; sinalizar retenção acima de 20%; sinalizar desempenho percentual abaixo de 60 quando disponível. Limiares são ilustrativos, não padrões oficiais. Exibir indicador, valor, referência, período e cobertura.

Recomendações condicionais: evasão elevada → investigar barreiras de permanência e avaliar apoio estudantil; retenção elevada → revisar gargalos curriculares; desempenho baixo → investigar lacunas pedagógicas e avaliar reforço; falta de recurso → verificar necessidade de infraestrutura. Não afirmar eficácia, causalidade ou prever resultado sem evidência. Mostrar justificativa, limites e próxima ação sugerida. Análise preditiva e mineração avançada ficam como evolução; regras e estatística descritiva não devem ser apresentadas como ML treinado.

## 10. Arquitetura
```mermaid
flowchart TD
 A[Fontes educacionais propostas] --> B[ETL e validação]
 B --> C[Repositório analítico]
 C --> D[Indicadores e análise]
 D --> E[Motor multicritério e regras]
 E --> F[Interface e relatórios]
 D --> F
 F --> G[Decisor humano]
 G -. reavaliação .-> F
```
No MVP, A/C são fixtures locais; B é validação e transformação em código; D/E são módulos TypeScript testáveis; F é a aplicação React. Em evolução, substituir o adaptador local por API (por exemplo FastAPI), PostgreSQL/Data Warehouse e processamento distribuído (por exemplo Spark), apenas quando houver volume e necessidade comprovados.

Estrutura sugerida: `src/app`, `src/pages`, `src/components`, `src/domain`, `src/data`, `src/services`, `src/styles`, `src/tests`, `docs/design`. Separar estado de filtros, repositório, cálculos, regras e componentes. Persistência local opcional de preferências e cenários; não guardar dados pessoais.

## 11. Direção visual
Referência: pitch, especialmente página 4. Identidade azul institucional e verde/teal, superfícies claras, menu lateral azul escuro, cartões compactos e visualização analítica profissional. Paleta provisória: #103B65, #087CB5, #009B83, #F4F7FA, #FFFFFF, #172B42. Tipografia sem serifa legível. Usar logo original quando disponibilizado; até lá, marca tipográfica NexoEdu, sem inventar logotipo oficial. Não inserir brasões UFS/DCOMP sem ativos e autorização adequados. PNGs posteriores estabelecerão a referência de layout; não bloquear implementação inicial por sua ausência. Gráficos precisam de legendas, unidades, contraste e valores acessíveis; evitar depender apenas da cor.

## 12. Cenários de aceitação e demonstração
1. Abrir panorama e escolher nível superior; KPIs e gráficos refletem apenas esse nível. Trocar para básico e verificar mudança; limpar filtros restaura escopo.
2. Selecionar UF e município; não exibir opções incompatíveis; comparar instituições do mesmo nível e ano.
3. Abrir inteligência, selecionar alerta e conferir valor, regra, período e evidência.
4. Abrir simulador, alterar pesos, conferir ranking e contribuições; comparar dois cenários; restaurar pesos; testar ausência de dados e pesos zero.
5. Abrir recomendações a partir do cenário; conferir ligação com ranking e fatores, sem afirmações causais.
6. Exportar CSV e resumo imprimível; conferir escopo, dados, pesos, fonte e marca de simulação.
7. Alterar perfil e conferir menu/visão; informar que não é autorização real.
8. Testar navegação por teclado, largura móvel, denominador zero, estado vazio, build e testes automatizados.

## 13. Limites e evolução
Não há confirmação do enunciado oficial, base real escolhida, integração institucional, modelo estatístico validado ou exigência de stack. A prioridade é um SAD demonstrável e coerente com o pitch. A validação acadêmica deve distinguir verificação de software, validade do modelo de decisão e eficácia de políticas educacionais. Para produção: governança de dados, avaliação de privacidade e segurança, fontes licenciadas e metodologias verificadas, validação com especialistas, testes de escala e acessibilidade.
