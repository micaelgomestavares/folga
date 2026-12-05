//! Scoped traversal. Never follow reparse points, including Windows junctions.
use std::{
    fs,
    path::Path,
    time::{Duration, SystemTime},
};

#[derive(Default, Clone, serde::Serialize)]
pub struct Report {
    pub bytes: u64,
    pub files: u64,
    pub kept: u64,
    pub failed: u64,
}

pub fn is_link(meta: &fs::Metadata) -> bool {
    #[cfg(windows)]
    {
        use std::os::windows::fs::MetadataExt;
        meta.file_type().is_symlink() || meta.file_attributes() & 0x400 != 0
    }
    #[cfg(not(windows))]
    {
        meta.file_type().is_symlink()
    }
}

pub fn validate_root(path: &Path) -> Result<(), String> {
    if !path.is_absolute() || path.parent().is_none() {
        return Err("Caminho de limpeza inválido.".into());
    }
    for part in path.ancestors() {
        if let Ok(meta) = fs::symlink_metadata(part) {
            if is_link(&meta) {
                return Err("Links e junctions não são limpos.".into());
            }
        }
    }
    let resolved = fs::canonicalize(path).unwrap_or_else(|_| path.to_path_buf());
    if resolved.parent().is_none() || (resolved.exists() && !resolved.is_dir()) {
        return Err("A raiz de limpeza precisa ser uma pasta de cache específica.".into());
    }
    let leaf = resolved
        .file_name()
        .unwrap_or_default()
        .to_string_lossy()
        .to_lowercase();
    if [
        "users",
        "windows",
        "system32",
        "program files",
        "programdata",
        "desktop",
        "documents",
        "downloads",
        "appdata",
        "local",
        "roaming",
        "src",
        "node_modules",
    ]
    .contains(&leaf.as_str())
    {
        return Err("Pasta protegida.".into());
    }
    let identity = |p: &Path| {
        fs::canonicalize(p)
            .unwrap_or_else(|_| p.to_path_buf())
            .to_string_lossy()
            .to_lowercase()
    };
    for protected in [
        dirs::home_dir(),
        dirs::desktop_dir(),
        dirs::document_dir(),
        dirs::download_dir(),
    ]
    .into_iter()
    .flatten()
    {
        if identity(&resolved) == identity(&protected) {
            return Err("As pastas pessoais do usuário são protegidas.".into());
        }
    }
    Ok(())
}

pub fn inspect(root: &Path, age: Option<Duration>, remove: bool) -> Report {
    let mut report = Report::default();
    if validate_root(root).is_err() {
        report.failed = 1;
        return report;
    }
    if !root.exists() {
        return report;
    }
    walk(root, root, age, remove, &mut report);
    report
}

fn walk(root: &Path, path: &Path, age: Option<Duration>, remove: bool, report: &mut Report) {
    if !path.starts_with(root) {
        report.failed += 1;
        return;
    }
    let Ok(meta) = fs::symlink_metadata(path) else {
        report.failed += 1;
        return;
    };
    if is_link(&meta) {
        report.kept += 1;
        return;
    }
    if meta.is_dir() {
        let Ok(entries) = fs::read_dir(path) else {
            report.failed += 1;
            return;
        };
        for entry in entries {
            match entry {
                Ok(entry) => walk(root, &entry.path(), age, remove, report),
                Err(_) => report.failed += 1,
            }
        }
        // Only empty child folders are removed. The approved root is retained.
        if remove && path != root {
            let _ = fs::remove_dir(path);
        }
        return;
    }
    if !meta.is_file() {
        report.kept += 1;
        return;
    }
    if age.is_some_and(|limit| {
        meta.modified()
            .ok()
            .and_then(|t| SystemTime::now().duration_since(t).ok())
            .is_none_or(|elapsed| elapsed < limit)
    }) {
        report.kept += 1;
        return;
    }
    if remove && fs::remove_file(path).is_err() {
        report.failed += 1;
        return;
    }
    report.bytes += meta.len();
    report.files += 1;
}
