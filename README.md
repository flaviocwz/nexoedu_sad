# NexoEdu

O NexoEdu é um protótipo de sistema de apoio à decisão para educação. A ideia é observar indicadores como evasão e retenção, escolher critérios e ver como os pesos mudam a ordem de prioridade das instituições.

Os registros foram gerados para a demonstração. A amostra inclui cinco regiões, 27 UFs e 53 municípios, de 2022 a 2026. As instituições são fictícias e os indicadores descrevem apenas esse recorte.

## Como rodar

Use Node.js 22.12 ou uma versão compatível mais recente. Na pasta do projeto, execute:

```sh
npm ci
npm run dev
```

Abra o endereço que o Vite mostrar no terminal. Para testar pelo celular, conecte o PC e o celular à mesma rede e inicie o servidor com `npm run dev -- --host 0.0.0.0 --port 3000`. Abra no celular o endereço da linha **Network**.

No celular, use a barra inferior para abrir as telas principais ou **Mais** para ver as demais e escolher o tema da interface. A opção **Sistema** segue a preferência do aparelho. Toque em **Filtros** para editar o recorte de ano, território e nível. As tabelas largas podem ser roladas na horizontal.

## Roteiro para apresentação

1. No **Panorama**, escolha um ano e um nível de ensino. Os filtros continuam ativos quando você troca de tela.
2. Em **Inteligência**, abra um alerta e confira o indicador e o limite que disparou a regra.
3. Em **Simulador**, altere os pesos dos cenários A e B. Expanda a linha de uma instituição para ver quantos pontos vieram de cada critério.
4. Abra **Recomendações** pelo botão do cenário que você acabou de editar. Voltar ao Simulador mantém esse cenário selecionado.
5. Exporte o CSV da comparação no Simulador. Em **Relatórios**, você também pode escolher entre Indicadores e Cenários A/B, baixar o CSV ou imprimir a prévia. A opção de salvar em PDF fica no painel de impressão do navegador.

A [metodologia da base v2.0](docs/ANALISE_TECNICA.md#calibração-da-base-v20) descreve as referências do Inep e os limites da amostra.

## Como o código está dividido

- `src/domain.ts` gera os registros e reúne os filtros, cálculos, regras de alerta e ranking.
- `src/main.tsx` reúne as telas, o estado compartilhado, a navegação e as exportações.
- `src/reports.ts` prepara os mesmos resultados A/B para a tela e o CSV e monta a exportação de indicadores.
- `src/charts.tsx` monta os gráficos e o mapa estadual. A geometria em `public/brasil.geojson` foi adaptada do [Click That ’Hood](https://github.com/codeforamerica/click_that_hood/blob/master/public/data/brazil-states.geojson).

## Verificações

```sh
npm run lint
npm test
npm run build
```

No projeto, `lint` faz a checagem de tipos do TypeScript. O build fica em `dist/`. Um servidor estático precisa encaminhar as URLs das telas para `index.html`.

## Limites da demonstração

A URL guarda o recorte, os pesos dos cenários e os limites de alerta. Ao recarregar ou copiar o endereço, a análise usa esses mesmos valores. Os perfis mudam o menu disponível. A análise roda no navegador com dados locais, e as recomendações são sugestões para investigar os indicadores observados. A comparação de infraestrutura está disponível em tabela por região.

A [especificação](docs/ESPECIFICACAO.md) registra o que foi planejado. A [análise técnica](docs/ANALISE_TECNICA.md) descreve o que está implementado e como conferir as correções.
