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

## Movimento na interface móvel

A barra usa uma cápsula de seleção que acompanha a troca de tela. O toque comprime brevemente o ícone e altera a forma da cápsula. O menu completo desliza sobre o conteúdo, acompanhado por uma transição de opacidade no fundo. Os filtros expandem no lugar, mantendo o recorte visível.

As referências da Apple orientam o uso de vidro nas superfícies de navegação, a resposta ao toque e a continuidade entre estados. Na web, os efeitos são feitos com CSS. A interface respeita as preferências de movimento e transparência reduzidos e usa um fundo sólido quando o navegador não oferece desfoque. [Materiais](https://developer.apple.com/design/human-interface-guidelines/materials) · [Movimento](https://developer.apple.com/design/human-interface-guidelines/motion) · [Liquid Glass em componentes personalizados](https://developer.apple.com/documentation/swiftui/applying-liquid-glass-to-custom-views)

O menu móvel oferece os temas Sistema, Claro e Escuro. A preferência fica salva no navegador. Gráficos e tabelas usam cores próprias do tema ativo, e a impressão usa a versão clara.
