//! Restricted orchestration for Folga cache locations and helpers.
use crate::{filesystem, recycle, upstream};
use serde::{Deserialize, Serialize};
use std::{
    collections::HashSet,
    path::{Path, PathBuf},
    time::Duration,
};
use tauri::Emitter;

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Item {
    pub id: String,
    pub name: String,
    pub group: String,
    pub about: String,
    pub paths: Vec<String>,
    pub bytes: u64,
    pub files: u64,
    pub available: bool,
    pub warning: Option<String>,
    pub method: String,
    pub destructive: bool,
}

#[derive(Clone)]
struct Target {
    item: Item,
    paths: Vec<PathBuf>,
    age: Option<Duration>,
    tool: Option<String>,
    args: Vec<String>,
    env: Option<String>,
    drives: Vec<PathBuf>,
}

#[derive(Default)]
pub struct Engine {
    targets: Option<Vec<Target>>,
    fixture: Option<PathBuf>,
}

#[derive(Deserialize)]
struct Definitions {
    rules: Vec<Definition>,
}
#[derive(Deserialize)]
struct Definition {
    id: String,
    name: String,
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CleanResult {
    pub id: String,
    pub name: String,
    pub phase: String,
    pub freed: u64,
    pub skipped: u64,
    pub note: String,
}

type CacheSpec = (
    &'static str,
    &'static str,
    Vec<PathBuf>,
    Option<&'static str>,
    Vec<&'static str>,
    Option<&'static str>,
    Vec<&'static str>,
    Option<u64>,
);

impl Engine {
    pub fn new() -> Self {
        let fixture = if cfg!(debug_assertions) {
            std::env::var_os("FOLGA_TEST_HOME").map(PathBuf::from)
        } else {
            None
        };
        Self {
            targets: None,
            fixture,
        }
    }

    #[cfg(test)]
    pub fn scan(&mut self) -> Result<Vec<Item>, String> {
        self.scan_with_progress(None, None)
    }

    pub fn scan_with_progress(
        &mut self,
        group_filter: Option<&str>,
        app: Option<&tauri::AppHandle>,
    ) -> Result<Vec<Item>, String> {
        if let Some(g) = group_filter {
            if g != "packages" && g != "windows" {
                return Err("Seção inválida.".into());
            }
        } else {
            self.targets = None;
        }
        let home = self
            .fixture
            .clone()
            .or_else(dirs::home_dir)
            .ok_or("Pasta do usuário indisponível.")?;
        let local = self
            .fixture
            .as_ref()
            .map(|p| p.join("local"))
            .or_else(dirs::data_local_dir)
            .ok_or("AppData indisponível.")?;
        let temp = self
            .fixture
            .as_ref()
            .map(|p| p.join("temp"))
            .unwrap_or_else(std::env::temp_dir);
        let windows = self
            .fixture
            .as_ref()
            .map(|p| p.join("Windows"))
            .unwrap_or_else(|| {
                PathBuf::from(
                    std::env::var_os("SystemRoot").unwrap_or_else(|| "C:\\Windows".into()),
                )
            });
        let definitions: Definitions =
            serde_json::from_str(include_str!("../../definitions/upstream-caches.json"))
                .map_err(|e| e.to_string())?;
        let filtered_rules: Vec<Definition> = definitions
            .rules
            .into_iter()
            .filter(|d| {
                let g = if ["temp", "system-temp", "recycle-bin"].contains(&d.id.as_str()) {
                    "windows"
                } else {
                    "packages"
                };
                group_filter.is_none_or(|want| want == g)
            })
            .collect();
        let total = filtered_rules.len();
        if let Some(app) = app {
            let _ = app.emit("scan-start", total);
        }
        let mut scanned_targets = Vec::new();
        for (idx, definition) in filtered_rules.into_iter().enumerate() {
            let id = definition.id;
            let (name, about, defaults, tool, args, env, query, age): CacheSpec = match id.as_str() {
                "npm" => ("npm", "Pacotes baixados. A próxima instalação pode precisar de internet.", vec![local.join("npm-cache")], Some("npm"), vec!["cache", "clean", "--force", "--cache", "{path}"], None, vec!["config", "get", "cache"], None),
                "pnpm" => ("pnpm", "Remove somente pacotes sem uso do store. O total recuperável pode ser menor que o tamanho mostrado.", vec![local.join("pnpm/store")], Some("pnpm"), vec!["store", "prune", "--store-dir", "{path}"], None, vec!["store", "path"], None),
                "yarn" => ("Yarn Classic", "Cache global do Yarn 1. Caches locais de projetos e Yarn 2+ ficam de fora.", vec![local.join("Yarn/Cache")], Some("yarn"), vec!["cache", "clean", "--cache-folder", "{path}"], None, vec!["cache", "dir"], None),
                "bun" => ("Bun", "Pacotes baixados pelo Bun. Dependências serão baixadas novamente quando necessário.", vec![home.join(".bun/install/cache")], Some("bun"), vec!["pm", "cache", "rm"], Some("BUN_INSTALL_CACHE_DIR"), vec!["pm", "cache"], None),
                "pip" => ("pip", "Wheels e downloads do Python. Seus ambientes virtuais são preservados.", vec![local.join("pip/Cache")], Some("pip"), vec!["cache", "purge", "--cache-dir", "{path}"], None, vec!["cache", "dir"], None),
                "uv" => ("uv", "Cache de pacotes Python. Ambientes existentes continuam disponíveis.", vec![local.join("uv/cache")], Some("uv"), vec!["cache", "clean", "--cache-dir", "{path}"], None, vec!["cache", "dir"], None),
                "cargo" => ("Cargo", "Arquivos .crate baixados. Fontes, toolchains e pastas target são preservados.", vec![if self.fixture.is_none() { std::env::var_os("CARGO_HOME").map(PathBuf::from).unwrap_or_else(|| home.join(".cargo")) } else { home.join(".cargo") }.join("registry/cache")], None, vec![], None, vec![], None),
                "nuget" => ("NuGet · HTTP", "Respostas HTTP do NuGet. Os pacotes globais instalados são preservados.", vec![if self.fixture.is_none() { std::env::var_os("NUGET_HTTP_CACHE_PATH").map(PathBuf::from).unwrap_or_else(|| local.join("NuGet/v3-cache")) } else { local.join("NuGet/v3-cache") }], None, vec![], None, vec![], None),
                "composer" => ("Composer", "Downloads e metadados de pacotes PHP. A pasta vendor dos projetos fica intacta.", vec![local.join("Composer")], Some("composer"), vec!["clear-cache"], Some("COMPOSER_CACHE_DIR"), vec!["config", "--global", "cache-dir"], None),
                "temp" => ("Temporários do usuário", "Somente arquivos com mais de 24 horas. Arquivos em uso são ignorados.", vec![temp.clone()], None, vec![], None, vec![], Some(24)),
                "system-temp" => ("Temporários do Windows", "Somente arquivos com mais de 7 dias. Itens sem permissão são mantidos e informados no resultado.", vec![windows.join("Temp")], None, vec![], None, vec![], Some(168)),
                "recycle-bin" => ("Lixeira", "Arquivos excluídos dos discos fixos. Esvaziar é permanente e exige confirmação separada.", vec![], None, vec![], None, vec![], None),
                _ => continue,
            };
            let group = if ["temp", "system-temp", "recycle-bin"].contains(&id.as_str()) {
                "windows"
            } else {
                "packages"
            };
            let display_name = if name.is_empty() {
                definition.name.clone()
            } else {
                name.to_string()
            };
            if let Some(app) = app {
                let _ = app.emit(
                    "scan-checking",
                    serde_json::json!({
                        "index": idx + 1,
                        "total": total,
                        "id": id,
                        "name": display_name,
                        "group": group,
                    }),
                );
            }
            let mut paths = defaults;
            let mut warning = None;
            let mut tool_exists = true;
            if self.fixture.is_none() {
                if let Some(tool_name) = tool {
                    let exe = upstream::which(tool_name);
                    tool_exists = exe.is_some();
                    if let Some(exe) = exe {
                        if id == "yarn"
                            && !upstream::run_capture(&exe, &["--version"], Duration::from_secs(8))
                                .is_some_and(|s| s.trim().starts_with("1."))
                        {
                            tool_exists = false;
                            warning =
                                Some("Esta versão suporta somente Yarn Classic (1.x).".into());
                        } else if !query.is_empty() {
                            if let Some(text) =
                                upstream::run_capture(&exe, &query, Duration::from_secs(8))
                            {
                                if let Some(found) = text
                                    .lines()
                                    .map(str::trim)
                                    .map(PathBuf::from)
                                    .find(|p| p.is_absolute() && p.is_dir())
                                {
                                    paths = vec![found];
                                }
                            }
                        }
                    } else {
                        warning = Some(format!("{tool_name} não está disponível no PATH. Nenhuma exclusão alternativa será feita."));
                    }
                }
            }
            let mut target = Target {
                item: Item {
                    id: id.clone(),
                    name: display_name,
                    group: group.into(),
                    about: about.into(),
                    paths: vec![],
                    bytes: 0,
                    files: 0,
                    available: false,
                    warning,
                    method: if tool.is_some() {
                        format!("{} {}", tool.unwrap_or_default(), args.join(" "))
                    } else if id == "recycle-bin" {
                        "API nativa da Lixeira do Windows".into()
                    } else {
                        "Remoção de arquivos nas pastas listadas".into()
                    },
                    destructive: id == "recycle-bin",
                },
                paths,
                age: age.map(|h| Duration::from_secs(h * 3600)),
                tool: tool.map(str::to_string),
                args: args.iter().map(|s| (*s).into()).collect(),
                env: env.map(str::to_string),
                drives: vec![],
            };
            if id == "recycle-bin" {
                if let Some(fixture) = &self.fixture {
                    target.paths = vec![fixture.join("trash")];
                    let r = filesystem::inspect(&target.paths[0], None, false);
                    target.item.bytes = r.bytes;
                    target.item.files = r.files;
                    target.item.available = r.files > 0;
                } else {
                    target.drives = recycle::drives();
                    match recycle::size(&target.drives) {
                        Ok((bytes, files)) => {
                            target.item.bytes = bytes;
                            target.item.files = files;
                            target.item.available = files > 0;
                        }
                        Err(error) => target.item.warning = Some(error),
                    }
                }
            } else {
                let mut valid = true;
                for path in &target.paths {
                    if let Err(error) = filesystem::validate_root(path) {
                        valid = false;
                        target.item.warning = Some(error);
                        continue;
                    }
                    let r = filesystem::inspect(path, target.age, false);
                    target.item.bytes += r.bytes;
                    target.item.files += r.files;
                    if r.failed > 0 {
                        target.item.warning = Some(
                            "Alguns itens não puderam ser lidos. O tamanho pode ser parcial."
                                .into(),
                        );
                    }
                }
                target.item.available = valid && tool_exists && target.item.files > 0;
            }
            target.item.paths = target
                .paths
                .iter()
                .chain(target.drives.iter())
                .map(|p| p.display().to_string())
                .collect();
            if let Some(app) = app {
                let _ = app.emit("cache-scanned", &target.item);
            }
            scanned_targets.push(target);
        }
        let items: Vec<Item> = scanned_targets.iter().map(|t| t.item.clone()).collect();
        if let Some(g) = group_filter {
            let mut merged = self.targets.take().unwrap_or_default();
            merged.retain(|t| t.item.group != g);
            merged.extend(scanned_targets);
            self.targets = Some(merged);
        } else {
            self.targets = Some(scanned_targets);
        }
        Ok(items)
    }

    pub fn clean(
        &mut self,
        ids: Vec<String>,
        confirmed: bool,
        recycle_confirmed: bool,
        app: Option<&tauri::AppHandle>,
    ) -> Result<Vec<CleanResult>, String> {
        if !confirmed {
            return Err("Revise e confirme a seleção antes de limpar.".into());
        }
        if ids.is_empty() {
            return Err("Selecione pelo menos um item.".into());
        }
        let targets = self
            .targets
            .as_ref()
            .ok_or("Faça uma nova análise antes de limpar.")?;
        let mut seen = HashSet::new();
        for id in &ids {
            if !seen.insert(id) {
                return Err("Seleção duplicada.".into());
            }
            let target = targets
                .iter()
                .find(|t| &t.item.id == id)
                .ok_or("Categoria não permitida.")?;
            if !target.item.available {
                return Err(format!(
                    "{} não está disponível para limpeza.",
                    target.item.name
                ));
            }
            if target.item.destructive && !recycle_confirmed {
                return Err("Confirme separadamente a exclusão permanente da Lixeira.".into());
            }
            for path in &target.paths {
                filesystem::validate_root(path)?;
            }
        }
        // Consume only the cleaned targets so the other section's scan stays valid,
        // while preventing the same item from being executed twice without rescanning.
        let mut remaining = self.targets.take().ok_or("Análise indisponível.")?;
        let mut to_clean = Vec::with_capacity(ids.len());
        for id in &ids {
            let pos = remaining
                .iter()
                .position(|t| &t.item.id == id)
                .ok_or("Item não encontrado.")?;
            to_clean.push(remaining.remove(pos));
        }
        if !remaining.is_empty() {
            self.targets = Some(remaining);
        }
        let mut results = Vec::new();
        for t in &to_clean {
            let id = &t.item.id;
            if let Some(app) = app {
                let _ = app.emit(
                    "clean-progress",
                    serde_json::json!({"id": id, "name": t.item.name, "phase": "running"}),
                );
            }
            let result = self.clean_target(t);
            if let Some(app) = app {
                let _ = app.emit("clean-progress", &result);
            }
            results.push(result);
        }
        Ok(results)
    }

    fn clean_target(&self, t: &Target) -> CleanResult {
        let mut result = CleanResult {
            id: t.item.id.clone(),
            name: t.item.name.clone(),
            phase: "done".into(),
            freed: 0,
            skipped: 0,
            note: "Limpeza concluída.".into(),
        };
        if t.item.destructive && self.fixture.is_none() {
            match recycle::empty(&t.drives) {
                Ok(()) => match recycle::size(&t.drives) {
                    Ok((after, _)) => {
                        result.freed = t.item.bytes.saturating_sub(after);
                        result.note = "Lixeira esvaziada. Espaço recuperado estimado pela diferença entre leituras.".into();
                    }
                    Err(error) => {
                        result.note = format!(
                            "Lixeira esvaziada; não foi possível medir o resultado: {error}"
                        );
                    }
                },
                Err(error) => {
                    result.phase = "failed".into();
                    result.note = error;
                }
            }
            return result;
        }
        for path in &t.paths {
            if let Err(error) = filesystem::validate_root(path) {
                result.phase = "failed".into();
                result.note = error;
                return result;
            }
            if self.fixture.is_none() && t.tool.is_some() {
                let before = filesystem::inspect(path, t.age, false).bytes;
                let tool = t.tool.as_deref().unwrap_or_default();
                let Some(exe) = upstream::which(tool) else {
                    result.phase = "failed".into();
                    result.note =
                        format!("{tool} indisponível; nenhuma exclusão alternativa executada.");
                    return result;
                };
                let args: Vec<String> = t
                    .args
                    .iter()
                    .map(|arg| {
                        if arg == "{path}" {
                            path.display().to_string()
                        } else {
                            arg.clone()
                        }
                    })
                    .collect();
                if !run_tool(
                    &exe,
                    &args,
                    t.env.as_deref().map(|key| (key, path.as_path())),
                ) {
                    result.phase = "failed".into();
                    result.note = format!("{tool} falhou ou excedeu 10 minutos. A ferramenta pode ter removido parte do cache; analise novamente. Nenhuma exclusão alternativa foi feita.");
                    return result;
                }
                result.freed +=
                    before.saturating_sub(filesystem::inspect(path, t.age, false).bytes);
                result.note = "Comando do gerenciador concluído. Espaço recuperado estimado pela diferença entre leituras.".into();
            } else {
                let r = filesystem::inspect(path, t.age, true);
                result.freed += r.bytes;
                result.skipped += r.kept + r.failed;
                if r.failed > 0 {
                    result.phase = if result.freed > 0 {
                        "partial"
                    } else {
                        "failed"
                    }
                    .into();
                    result.note =
                        format!("{} itens sem acesso ou em uso foram mantidos.", r.failed);
                } else if r.kept > 0 {
                    result.note = format!("{} itens recentes ou links foram mantidos.", r.kept);
                }
            }
        }
        result
    }
}

// Run a reviewed local command without exposing shell arguments.
fn run_tool(exe: &Path, args: &[String], env: Option<(&str, &Path)>) -> bool {
    use std::process::Stdio;
    if env.is_none() {
        let refs: Vec<&str> = args.iter().map(String::as_str).collect();
        return upstream::run_ok(exe, &refs, Duration::from_secs(600));
    }
    let mut command = upstream::command(exe);
    command
        .args(args)
        .stdin(Stdio::null())
        .stdout(Stdio::null())
        .stderr(Stdio::null());
    if let Some((key, value)) = env {
        command.env(key, value);
    }
    let Ok(mut child) = command.spawn() else {
        return false;
    };
    let start = std::time::Instant::now();
    loop {
        match child.try_wait() {
            Ok(Some(status)) => return status.success(),
            Ok(None) if start.elapsed() < Duration::from_secs(600) => {
                std::thread::sleep(Duration::from_millis(100))
            }
            _ => {
                let _ = child.kill();
                let _ = child.wait();
                return false;
            }
        }
    }
}

#[cfg(test)]
mod verification {
    use super::*;
    #[test]
    fn selection_confirmation_and_scan_consumption() {
        let root = crate::verification::fixture("engine");
        std::fs::create_dir_all(root.join("local/npm-cache")).unwrap();
        std::fs::create_dir_all(root.join("trash")).unwrap();
        std::fs::write(root.join("local/npm-cache/package.tgz"), b"package").unwrap();
        std::fs::write(root.join("trash/keep-until-confirmed.txt"), b"trash").unwrap();
        let mut engine = Engine {
            targets: None,
            fixture: Some(root.clone()),
        };
        assert!(engine.clean(vec!["npm".into()], true, false, None).is_err());
        let items = engine.scan().unwrap();
        assert_eq!(items.len(), 12);
        assert!(
            root.join("local/npm-cache/package.tgz").exists(),
            "scan must be read-only"
        );
        assert!(engine
            .clean(vec!["projects".into()], true, true, None)
            .is_err());
        assert!(engine
            .clean(vec!["npm".into(), "npm".into()], true, false, None)
            .is_err());
        assert!(engine
            .clean(vec!["npm".into()], false, false, None)
            .is_err());
        assert!(engine
            .clean(vec!["recycle-bin".into()], true, false, None)
            .is_err());
        assert!(root.join("trash/keep-until-confirmed.txt").exists());
        let result = engine.clean(vec!["npm".into()], true, false, None).unwrap();
        assert_eq!(result[0].freed, 7);
        assert!(!root.join("local/npm-cache/package.tgz").exists());
        assert!(
            root.join("trash/keep-until-confirmed.txt").exists(),
            "unselected trash must survive"
        );
        assert!(
            engine.clean(vec!["npm".into()], true, false, None).is_err(),
            "scan must be consumed"
        );
        engine.scan().unwrap();
        let result = engine
            .clean(vec!["recycle-bin".into()], true, true, None)
            .unwrap();
        assert_eq!(result[0].freed, 5);
        assert!(!root.join("trash/keep-until-confirmed.txt").exists());

        let pkg_only = engine.scan_with_progress(Some("packages"), None).unwrap();
        assert_eq!(pkg_only.len(), 9);
        assert!(pkg_only.iter().all(|i| i.group == "packages"));

        let win_only = engine.scan_with_progress(Some("windows"), None).unwrap();
        assert_eq!(win_only.len(), 3);
        assert!(win_only.iter().all(|i| i.group == "windows"));
    }
}
