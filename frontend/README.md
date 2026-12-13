# Frontend

Código da interface web do Governance Hub.

## Estrutura

- `public/`: arquivos públicos servidos diretamente pela aplicação.
- `src/assets/`: imagens, fontes e outros recursos importados pelo código.
- `src/components/`: componentes reutilizáveis da interface.
- `src/features/`: módulos organizados por domínio ou funcionalidade.
- `src/hooks/`: hooks reutilizáveis da aplicação.
- `src/app/`: estrutura de rotas do App Router do Next.js, incluindo páginas, layouts, estados de carregamento e demais arquivos relacionados às rotas.
- `src/services/`: integração com APIs e serviços externos.
- `src/styles/`: estilos globais, tokens e temas da aplicação.
- `src/lib/`: utilitários, configurações e clientes compartilhados.
- `src/providers/`: providers globais da aplicação.
- `tests/`: testes do frontend.

A aplicação utilizará Next.js com o App Router e TypeScript. As rotas devem ser criadas dentro de `src/app`. Não é necessário manter pastas separadas para `pages` ou `routes`.