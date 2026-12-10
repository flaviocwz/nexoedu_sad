# Referências visuais NexoEdu

Três pranchas PNG, com quatro telas cada, para orientar a implementação de componentes reais. A ordem de leitura é superior esquerda, superior direita, inferior esquerda, inferior direita.

| Prancha | Telas |
|---|---|
| 01 | Panorama, Territórios, Estudantes, Cursos e Escolas |
| 02 | Inteligência e Mineração, Simulador, Recomendações, Indicadores |
| 03 | Instituições, Infraestrutura, Relatórios, Administração |

## Diretrizes de implementação
- Sidebar azul-marinho, item ativo verde/teal, conteúdo claro, cartões brancos, tipografia sans-serif, gráficos azuis e verdes. Padronizar o logo e a navegação em todas as rotas.
- As imagens são referências conceituais, não especificações de dados nem screenshots do sistema implementado. Não usar PNG como interface.
- Números, nomes, projeções, metas e correlações das imagens são ilustrativos e não devem ser reproduzidos como fatos. Não alegar causalidade, acurácia ou impacto de políticas sem validação. O simulador implementará comparação de prioridades por pesos conforme ESPECIFICACAO.md.
- Não comparar IDEB e ENADE como se fossem a mesma medida; apresentar indicadores específicos de cada nível. Não tratar educação técnica e básica como categorias mutuamente exclusivas sem definir o recorte.
- Estudantes: usar somente agregados sintéticos, sem dados individuais reais. Administração: demonstração de perfis e catálogo de dados, não autenticação real.
- Em caso de divergência, prevalecem AGENTS.md e docs/ESPECIFICACAO.md para comportamento, dados e critérios de aceitação; as imagens orientam somente o visual.
