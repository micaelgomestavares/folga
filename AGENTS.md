# Folga

- Projeto Windows independente em Rust + Tauri 2, React/TypeScript, Vite e Bun.
- Escopo: caches de gerenciadores de pacotes, temporários antigos e Lixeira. Não adicionar processos, portas, Docker, modelos de IA, registro ou limpeza de projetos sem pedido.
- Design: azul cobalto e marinho, papel claro, composição editorial e halftones. Consultar `brandbook/index.html` e `brandbook/tokens.json`.
- Código reaproveitado: `docs/UPSTREAM.md`. Preservar licença MIT e créditos. Não sobrescrever adaptações locais pelo checkout `.upstream`.
- Implementar diretamente, sem TDD, conforme preferência explícita do usuário. Depois verificar build, tipos, lint e comportamento relevante.
- Nunca executar limpeza real durante verificação. Usar fixtures em `.test-data/`; `FOLGA_TEST_HOME` funciona apenas em builds de desenvolvimento.
- Frontend envia IDs, nunca caminhos ou comandos de exclusão. Manter confirmação adicional da Lixeira, validação de caminhos, proteção de links/junctions e idade por arquivo temporário.
- Verificação: `bun run lint`, `bun run build`, `cargo fmt --manifest-path src-tauri/Cargo.toml --check`, `cargo clippy --manifest-path src-tauri/Cargo.toml -- -D warnings`, `cargo test --manifest-path src-tauri/Cargo.toml` e `bun run app:build`.
- Playwright deve ser executado por Node no Windows (`bun run check:ui` já faz isso); o Bun pode travar a conexão por pipe com o Chrome.
