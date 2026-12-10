# Instruções para agentes de desenvolvimento — NexoEdu

Leia `README.md` e `docs/ESPECIFICACAO.md` antes de modificar o projeto. O documento de especificação é o contrato funcional. Os PNGs em `docs/design/`, quando fornecidos, são referências visuais, não telas estáticas a serem inseridas como imagens. Reproduza suas estruturas com componentes reais, preservando legibilidade, acessibilidade e comportamento definido na especificação.

## Diretrizes obrigatórias
- Implementar em português do Brasil. Não inventar dados oficiais, integrações, resultados de IA ou capacidades de produção.
- Priorizar o fluxo completo de apoio à decisão antes de recursos secundários. Não entregar apenas um dashboard decorativo.
- Usar React, TypeScript estrito, Vite, Tailwind, ECharts e Vitest como stack inicial proposta. Evitar back-end obrigatório para esta versão; separar interfaces de acesso a dados para futura API.
- Manter dados demonstrativos determinísticos e coerentes entre telas. Não usar números aleatórios a cada renderização. Identificar origem, período, unidade e natureza simulada dos dados.
- Usar o mesmo estado de filtros nas análises pertinentes. Não misturar denominadores nem comparar indicadores incompatíveis entre níveis de ensino.
- Implementar funções puras e testadas de agregação, validação, normalização e ranking. Não gerar recomendações aleatórias ou afirmar causalidade.
- Não incluir dados pessoais reais, segredos, senhas ou autenticação fictícia apresentada como segurança efetiva. Perfis são modos demonstrativos.
- Nenhum botão principal deve ser inerte. Funcionalidades fora do escopo devem ser omitidas ou claramente identificadas como futuras.
- Não rasterizar a interface com screenshots. Usar componentes reutilizáveis, navegação real, estados vazios, carregamento e mensagens de erro.
- Não remover trabalho existente sem necessidade. Documentar decisões e divergências da especificação. Não publicar/deployar sem solicitação.

## Sequência de trabalho
1. Inspecionar o repositório; criar estrutura e dependências se vazio.
2. Implementar fixtures, tipos, filtros e testes de cálculo.
3. Implementar shell responsivo, panorama, território, instituições, estudantes, indicadores e infraestrutura.
4. Implementar inteligência analítica, simulador e recomendações integrados.
5. Implementar relatórios, modos de perfil e administração demonstrativa.
6. Aplicar referências visuais quando disponíveis; verificar responsividade e acessibilidade.
7. Rodar testes, lint, build e validar os fluxos de aceitação. Atualizar README e registrar limitações.

## Definição de pronto
Aplicação inicia com comandos documentados; build sem erros; testes dos cálculos aprovados; filtros e navegação funcionam; ranking reage aos pesos; recomendações explicam os critérios; CSV exporta dados filtrados; todos os indicadores exibem contexto; perfis demonstrativos são identificados; não há erros de console no fluxo principal. Se algum requisito não puder ser atendido, informar claramente no relatório final.

## Referências visuais
Leia `docs/design/README.md` e examine as três pranchas PNG antes de implementar a UI. Preserve a identidade visual, mas dê precedência à especificação técnica sobre números e funcionalidades ilustrativos das imagens.
