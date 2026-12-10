# Como o NexoEdu funciona hoje

A primeira revisão partiu da versão `f88f500`, que já incluía a ATT-01. A análise partiu do código e das telas em execução. A [especificação](ESPECIFICACAO.md) serviu para conferir o comportamento esperado.

## Do filtro ao relatório

1. Ao abrir a aplicação, `main.tsx` monta o menu e escolhe a tela pelo caminho da URL. O componente `App` lê ano, território, pesos e limites da URL com as funções de `analysis-context.ts`. O perfil de visualização vale enquanto a página estiver aberta.
2. `localRepository.read`, em `domain.ts`, seleciona as observações que atendem aos filtros. A base tem 240 observações, com 48 escolas em cada um dos cinco anos. Cada escola tem uma oferta de ensino fundamental ou médio.
3. `summarize` soma as matrículas. Na evasão, soma o número de evadidos e divide pela soma das matrículas dos registros válidos. Isso evita dar o mesmo peso a uma unidade de 100 matrículas e a outra de 900. A retenção segue a mesma lógica com seu próprio numerador. As telas de indicadores e relatórios mostram desempenho por etapa.
4. `detect` gera alertas quando um indicador cruza o limite configurado. A regra de crescimento da evasão compara a unidade com o ano anterior, em pontos percentuais.
5. `rank` compara escolas do mesmo recorte e ano. A pontuação é a média dos critérios ponderada pelos pesos. O indicador de baixo desempenho é calculado como 100 menos o desempenho percentual. Quando falta um critério com peso positivo, a instituição fica fora daquele cenário.
6. As recomendações mostram a contribuição de cada critério e acrescentam sugestões de investigação a partir dos alertas e dos recursos disponíveis. O Simulador exporta a comparação A/B. A tela de Relatórios exporta os indicadores do recorte e usa a impressão do navegador para gerar o resumo.

Por exemplo, com evasão de 20%, retenção de 10% e desempenho de 70%, os pesos 50, 30 e 20 geram `(50 × 20 + 30 × 10 + 20 × 30) / 100 = 19` pontos. A pontuação indica prioridade dentro do recorte.

## Problemas reproduzidos na versão anterior

| Prioridade | Passos | Resultado observado | Correção aplicada |
|---|---|---|---|
| Alta | No Simulador, selecione 2024, ative B, defina 71 para evasão e abra as Recomendações. Recarregue a página. | A tela ainda mostra B, mas o ano volta para 2026 e o peso para 20. | Os parâmetros da URL guardam o recorte, os pesos A/B e os limites usados na análise. |
| Média | Em Instituições, pesquise primeiro `São Paulo` e depois `Sao Paulo`, com os filtros iniciais. | A primeira busca retorna seis linhas. A segunda retorna zero. | A busca normaliza os acentos nos dois lados. |
| Média | Abra `/inteligencia?regra=desconhecida` com os filtros iniciais. | A lista começa vazia. Ao escolher **Todas**, aparecem 119 alertas. | Uma regra desconhecida abre a lista com **Todas**. |

Em **Territórios**, após selecionar SE e Aracaju, a tabela mostrava apenas Aracaju. Isso dificultava a comparação. A tabela agora mantém o recorte estadual, marca o município selecionado e deixa os gráficos detalharem o recorte ativo.

## Próximos ajustes

- **ATT-02.** Acrescentar o motivo das exclusões por cenário ao CSV. Hoje a planilha inclui pesos, recorte, fonte e contribuições, mas a exclusão aparece como `N/D`. O resumo imprimível descreve os indicadores e ainda não apresenta o ranking A/B.
- **ATT-03.** Tirar as telas e a exportação de `main.tsx` e separar a geração da base das funções de análise em `domain.ts`. Com essas divisões, dá para testar o recorte e a montagem do relatório sem renderizar a aplicação toda. Adicionar o teste de navegação à CI.
- **ATT-04.** Mostrar as primeiras posições e as maiores mudanças do ranking antes da tabela completa. Carregar partes mais pesadas sob demanda e medir novamente. Nesta versão, o Vite apontou cerca de 923 kB de JavaScript minificado no arquivo inicial, ou 304 kB com gzip.

## Conferência

A checagem TypeScript, os sete testes de domínio e os três testes de contexto da URL e o build passaram. No Chromium, os três problemas foram reproduzidos a 360 px e o resumo imprimível foi gerado. O build concluiu com avisos sobre o tamanho do JavaScript e diretivas de uma dependência. Os casos da tabela servem como roteiro para conferir as correções.
