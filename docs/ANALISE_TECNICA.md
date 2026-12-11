# Como o NexoEdu funciona hoje

A primeira revisão partiu da versão `f88f500`, que já incluía a ATT-01. A análise partiu do código e das telas em execução. A [especificação](ESPECIFICACAO.md) serviu para conferir o comportamento esperado.

## Do filtro ao relatório

1. Ao abrir a aplicação, `main.tsx` monta o menu e escolhe a tela pelo caminho da URL. O componente `App` lê ano, nível, território, pesos e limites da URL com as funções de `analysis-context.ts`. O perfil de visualização vale enquanto a página estiver aberta.
2. `localRepository.read`, em `domain.ts`, seleciona as observações que atendem aos filtros. A base tem 1.860 observações, com 372 unidades em cada um dos cinco anos. Cada unidade tem uma oferta e um nível no modelo atual.
3. `summarize` soma as matrículas. Na evasão, soma o número de evadidos e divide pela soma das matrículas dos registros válidos. Isso evita dar o mesmo peso a uma unidade de 100 matrículas e a outra de 900. A retenção segue a mesma lógica com seu próprio numerador. O cálculo de desempenho aceita um nível de cada vez.
4. `detect` gera alertas quando um indicador cruza o limite configurado. A regra de crescimento da evasão compara a unidade com o ano anterior, em pontos percentuais.
5. `rank` compara instituições do mesmo nível e ano. A pontuação é a média dos critérios ponderada pelos pesos. O indicador de baixo desempenho é calculado como 100 menos o desempenho percentual. Quando falta um critério com peso positivo, a instituição fica fora daquele cenário.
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

- **ATT-02.** Acrescentar o motivo das exclusões por cenário ao CSV. Hoje a planilha inclui pesos, recorte, fonte e contribuições, mas a versão anterior apresentava a exclusão apenas como `N/D`. O modelo de cenários agora inclui o ranking e os motivos de exclusão.
- **ATT-03.** Tirar as telas e a exportação de `main.tsx` e separar a geração da base das funções de análise em `domain.ts`. Com essas divisões, dá para testar o recorte e a montagem do relatório sem renderizar a aplicação toda. Adicionar o teste de navegação à CI.
- **ATT-04.** O Simulador agora mostra as primeiras posições e as maiores mudanças antes da tabela completa. O carregamento sob demanda continua como melhoria futura. Nesta versão, o Vite apontou cerca de 923 kB de JavaScript minificado no arquivo inicial, ou 304 kB com gzip.

## Conferência

A checagem TypeScript, os sete testes de domínio e os três testes de contexto da URL e o build passaram. No Chromium, os três problemas foram reproduzidos a 360 px e o resumo imprimível foi gerado. O build concluiu com avisos sobre o tamanho do JavaScript e diretivas de uma dependência. Os casos da tabela servem como roteiro para conferir as correções.


## Calibração da base v2.0

A base tem 53 municípios reais nas 27 UFs, com instituições e observações fictícias. O porte varia por oferta e município. Cada instituição fictícia tem uma única oferta para evitar dupla contagem no protótipo. Na educação real, uma matrícula no técnico pode coexistir com uma matrícula no ensino médio.

- **Básico.** Fundamental e médio usam faixas diferentes de porte, idade e permanência. O abandono publicado pelo Inep serve como referência de ordem de grandeza e define um recorte distinto da evasão anual simulada. [Taxas de rendimento escolar](https://www.gov.br/inep/pt-br/acesso-a-informacao/dados-abertos/indicadores-educacionais/taxas-de-rendimento-escolar)
- **Técnico.** A distribuição por rede foi inspirada na EPT de 2024, com 1.570.993 matrículas públicas entre 2.575.293 matrículas. Na amostra técnica de 2024, a rede pública responde por 60,2%. O total oficial da EPT é mais amplo que o recorte técnico da amostra. [Censo Escolar 2024](https://www.gov.br/inep/pt-br/centrais-de-conteudo/noticias/censo-escolar/matriculas-em-tempo-integral-e-da-ept-crescem-em-2024)
- **Superior.** A participação oficial da EaD na graduação de 2024 foi de 50,7%. Os perfis simulados produzem 52,4% de matrículas EaD em 2024, com uma mistura de instituições presenciais e a distância. [Censo da Educação Superior 2024](https://www.gov.br/inep/pt-br/centrais-de-conteudo/noticias/censo-da-educacao-superior/inep-divulga-resultado-do-censo-superior-2024)
- **Território.** Os nomes geográficos seguem a referência do IBGE. A seleção de municípios é intencional e tem cobertura parcial em cada UF. [Localidades do IBGE](https://servicodados.ibge.gov.br/api/v1/localidades/estados)

Os pesos de porte, crescimento, desempenho, evasão e retenção são hipóteses da demonstração. As taxas sintéticas anuais usam a coorte local de matrículas. As séries oficiais de abandono e de trajetória no superior têm definições e períodos próprios.

## Relatórios e interface

O modelo de indicadores tem série anual e tabela por UF ou município. O modelo A/B recebe o mesmo recorte, nível e pesos do Simulador. A prévia, a impressão e o CSV de cenários usam o mesmo ranking. Os CSVs começam com um cabeçalho único e repetem a fonte e o recorte em cada linha. A impressão nativa permite salvar o PDF. A paginação e os rodapés dependem do suporte do navegador a CSS de impressão.

Os gráficos usam transições curtas e respeitam a preferência de movimento reduzido. As primeiras posições e as mudanças de ranking aparecem antes da tabela completa.
