<p align="center">
  <img src="brandbook/assets/logos/folga-logo-primary.svg" alt="Folga" width="190">
</p>

<h1 align="center">Espaço para o que vem.</h1>

<p align="center">
  Um utilitário Windows para revisar e limpar caches, temporários antigos e a Lixeira.
</p>

<p align="center">
  <a href="#pt-br">Português</a> · <a href="#english">English</a> · MIT
</p>

<p align="center">
  <img src="brandbook/assets/previews/app-light.png" alt="Folga no tema claro, em português" width="48%">
  <img src="brandbook/assets/previews/app-dark.png" alt="Folga no tema escuro, em português" width="48%">
</p>
<p align="center">
  <img src="brandbook/assets/previews/app-mobile.png" alt="Folga em uma tela estreita" width="200">
</p>
<p align="center"><sub>Capturas em português. O idioma pode ser trocado para inglês na lateral do aplicativo.</sub></p>

<a id="pt-br"></a>
## Português

Folga é um aplicativo desktop para Windows que ajuda a recuperar espaço sem esconder o que será removido. Primeiro ele analisa; você escolhe os itens e confirma antes de qualquer limpeza. A interface oferece português e inglês, temas claro e escuro, e respeita a preferência por movimento reduzido.

### O que pode analisar

- Caches de npm, pnpm, Yarn Classic (1.x), Bun, pip, uv, Cargo (arquivos `.crate`), NuGet (cache HTTP) e Composer.
- Arquivos temporários do usuário com mais de 24 horas.
- Arquivos temporários do Windows com mais de 7 dias.
- A Lixeira dos discos fixos.

### Segurança e limites

- A análise é somente leitura. Nenhum item começa selecionado.
- A interface envia identificadores de categorias, nunca caminhos ou comandos de exclusão.
- A limpeza exige revisão e confirmação. A Lixeira tem uma confirmação adicional.
- O backend valida os itens contra a análise mais recente, recusa caminhos protegidos e não segue links ou junctions.
- A idade é verificada por arquivo, inclusive dentro de subpastas. Arquivos em uso ou sem permissão são mantidos.
- Comandos de gerenciadores de pacotes não são substituídos por exclusões diretas quando falham.
- O tamanho do store do pnpm é uma estimativa máxima; pacotes em uso podem continuar necessários.
- Não limpa projetos, `node_modules`, processos, portas, Docker, registro, drivers, navegadores, atualizações do Windows ou modelos de IA.
- Não há contas, telemetria, regras remotas, atualizações automáticas ou serviços em segundo plano.
- Os gerenciadores de pacotes mantêm o próprio comportamento de rede.

### Baixar

Abra a aba **Releases** deste repositório no GitHub e baixe o instalador Windows x64, com nome semelhante a `Folga_0.1.0_x64-setup.exe`. O instalador NSIS é por usuário. O executável não é assinado digitalmente, então o Windows pode exibir um aviso do SmartScreen.

### Desenvolver no Windows

Requisitos: Windows x64, Bun, Rust com toolchain MSVC, Visual Studio C++ Build Tools, Windows SDK e WebView2.

```powershell
bun install
bun run app
```

`bun run dev` abre somente a interface web. Não dá acesso aos arquivos do computador.

Comandos de verificação e build:

```powershell
bun run lint
bun run typecheck
bun run build
cargo fmt --manifest-path src-tauri/Cargo.toml --check
cargo clippy --manifest-path src-tauri/Cargo.toml -- -D warnings
cargo test --manifest-path src-tauri/Cargo.toml
bun run app:build
```

O instalador local é criado em `src-tauri/target/release/bundle/nsis/`.

### Publicar uma versão

O workflow de release compila o instalador no Windows e o anexa a uma release do GitHub quando uma tag SemVer é enviada. Antes de publicar, mantenha as versões em `package.json`, `src-tauri/Cargo.toml` e `src-tauri/tauri.conf.json` sincronizadas. A tag deve corresponder à versão Tauri, por exemplo:

```powershell
git tag vX.Y.Z
git push origin vX.Y.Z
```

O GitHub Actions cria a release e publica o `.exe` para download. Substitua `X.Y.Z` pela versão sincronizada nos três arquivos. A assinatura de código não está configurada.

### Licença e créditos

Folga é distribuído sob a licença MIT. O projeto inclui código MIT adaptado; os avisos de licença e os créditos de origem foram preservados. Consulte [LICENSE](LICENSE) e [docs/UPSTREAM.md](docs/UPSTREAM.md) para os termos e o histórico das adaptações.

<a id="english"></a>
## English

Folga is a Windows desktop utility that helps reclaim disk space without hiding what will be removed. It scans first; you choose the items and confirm before cleanup. The interface supports Portuguese and English, light and dark themes, and reduced-motion preferences.

The project is maintained by **Micael**. Its interface uses React and TypeScript; system operations are implemented in Rust with Tauri 2.

### What it can scan

- Caches from npm, pnpm, Yarn Classic (1.x), Bun, pip, uv, Cargo (`.crate` files), NuGet (HTTP cache), and Composer.
- User temporary files older than 24 hours.
- Windows temporary files older than 7 days.
- The Recycle Bin on fixed disks.

### Safety and scope

- Scanning is read-only. Nothing is selected by default.
- The UI sends category identifiers, never file paths or deletion commands.
- Cleanup requires review and confirmation. The Recycle Bin has an additional confirmation.
- The backend validates items against the latest scan, rejects protected paths, and does not follow links or junctions.
- Age is checked per file, including files in subfolders. Files in use or without permission are kept.
- Package-manager commands are not replaced with direct deletion when they fail.
- The pnpm store size is a maximum estimate; packages in use may still be needed.
- Folga does not clean projects, `node_modules`, processes, ports, Docker, the registry, drivers, browsers, Windows updates, or AI models.
- There are no accounts, telemetry, remote rules, automatic updates, or background services.
- Package managers retain their own network behavior.

### Download

Open this repository's **Releases** page on GitHub and download the Windows x64 installer, named like `Folga_0.1.0_x64-setup.exe`. The NSIS installer is per-user. The executable is not digitally signed, so Windows may show a SmartScreen warning.

### Develop on Windows

Requirements: Windows x64, Bun, Rust with the MSVC toolchain, Visual Studio C++ Build Tools, the Windows SDK, and WebView2.

```powershell
bun install
bun run app
```

`bun run dev` starts only the web interface. It cannot access files on your computer.

Verification and build commands:

```powershell
bun run lint
bun run typecheck
bun run build
cargo fmt --manifest-path src-tauri/Cargo.toml --check
cargo clippy --manifest-path src-tauri/Cargo.toml -- -D warnings
cargo test --manifest-path src-tauri/Cargo.toml
bun run app:build
```

The local installer is created in `src-tauri/target/release/bundle/nsis/`.

### Publish a release

The release workflow builds the installer on Windows and attaches it to a GitHub Release when a SemVer tag is pushed. Keep the versions in `package.json`, `src-tauri/Cargo.toml`, and `src-tauri/tauri.conf.json` in sync before publishing. The tag must match the Tauri version, for example:

```powershell
git tag vX.Y.Z
git push origin vX.Y.Z
```

GitHub Actions creates the release and publishes the `.exe` for download. Replace `X.Y.Z` with the version synchronized across all three files. Code signing is not configured.

### License and credits

Folga is distributed under the MIT license. The project includes adapted MIT-licensed code; its license notices and source credits are preserved. See [LICENSE](LICENSE) and [docs/UPSTREAM.md](docs/UPSTREAM.md) for the terms and adaptation history.
