# NexoEdu — Inteligência de Dados Educacionais

MVP acadêmico de um sistema de apoio à decisão para educação básica, técnica e superior. A aplicação usa dados sintéticos, determinísticos e agregados em cinco regiões, 12 UFs, 24 municípios e cinco anos. As instituições são fictícias e a cobertura é parcial.

## Executar

Requisitos: Node.js 22.12+ e npm.

```sh
npm ci
npm run dev
npm run lint
npm test
npm run build
```

O Vite informa a URL local. O build de produção fica em `dist/` e requer fallback para `index.html` nas rotas da aplicação.

## Demonstração

1. No Panorama, altere os filtros de localização, nível e ano. Use **Limpar** para restaurar o recorte.
2. Em Inteligência, abra um alerta para consultar valor, regra e cobertura.
3. No Simulador, escolha o nível, edite os pesos A/B e abra uma instituição para ver as contribuições. Exporte a comparação em CSV.
4. Abra as recomendações pelo botão do cenário. Ao voltar ao Simulador, o mesmo cenário fica selecionado. Em Relatórios, exporte os indicadores filtrados ou imprima o resumo.
5. Em Instituições ou Cursos e Escolas, selecione o nome para expandir os detalhes na tabela. No celular, feche o menu pelo botão **Fechar menu** ou com **Esc**.
6. Altere o perfil no cabeçalho para testar os modos de visualização.

## Dados e limites

A base representa uma oferta por unidade e ano. Cada unidade tem um nível exclusivo para simplificar a demonstração. O denominador sintético de evasão, retenção e avaliação é a coorte de matrículas, limitado aos registros com valor disponível. O desempenho é percentual, com séries independentes por nível. A pontuação multicritério ordena alternativas comparáveis no recorte. Os parâmetros e os perfis valem durante a sessão.

O MVP usa regras e estatística descritiva. Integração com fontes oficiais, autenticação real, predição e validação de eficácia de políticas ficam para evolução. A geometria estadual simplificada, distribuída localmente, deriva do [Click That ’Hood](https://github.com/codeforamerica/click_that_hood/blob/master/public/data/brazil-states.geojson). As cores do mapa representam exclusivamente a amostra simulada.

A implementação segue a [especificação](docs/ESPECIFICACAO.md) e a [referência visual](docs/design/README.md). O mapa de infraestrutura foi substituído por comparação tabular por região. A exportação de relatório usa CSV e a impressão nativa do navegador, que permite salvar o resumo em PDF.
