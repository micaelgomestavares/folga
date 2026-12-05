//! Post-implementation checks. All deletions are restricted to project-owned fixtures.
use crate::filesystem;
use std::{
    fs,
    path::PathBuf,
    time::{Duration, SystemTime},
};

pub fn fixture(name: &str) -> PathBuf {
    let base = PathBuf::from(env!("CARGO_MANIFEST_DIR"))
        .parent()
        .unwrap()
        .join(".test-data");
    let root = base.join(format!(
        "{name}-{}",
        SystemTime::now()
            .duration_since(SystemTime::UNIX_EPOCH)
            .unwrap()
            .as_nanos()
    ));
    fs::create_dir_all(&root).unwrap();
    assert!(root
        .canonicalize()
        .unwrap()
        .starts_with(base.canonicalize().unwrap()));
    root
}

#[test]
fn recent_nested_files_survive_temp_cleanup() {
    let root = fixture("age");
    let nested = root.join("cache/nested");
    fs::create_dir_all(&nested).unwrap();
    let old = nested.join("old.tmp");
    let recent = nested.join("recent.tmp");
    fs::write(&old, b"old-cache").unwrap();
    fs::write(&recent, b"in-progress").unwrap();
    let time = SystemTime::now() - Duration::from_secs(48 * 3600);
    fs::File::options()
        .write(true)
        .open(&old)
        .unwrap()
        .set_times(fs::FileTimes::new().set_modified(time))
        .unwrap();
    let measured =
        filesystem::inspect(&root.join("cache"), Some(Duration::from_secs(86400)), false);
    assert_eq!(measured.bytes, 9);
    assert!(old.exists());
    let removed = filesystem::inspect(&root.join("cache"), Some(Duration::from_secs(86400)), true);
    assert_eq!(removed.bytes, 9);
    assert!(!old.exists());
    assert!(recent.exists());
    assert!(root.join("cache").exists());
}

#[test]
fn protected_roots_are_rejected() {
    assert!(filesystem::validate_root(std::path::Path::new("C:\\")).is_err());
    assert!(filesystem::validate_root(std::path::Path::new("C:\\Windows")).is_err());
    assert!(filesystem::validate_root(std::path::Path::new("relative/cache")).is_err());
    if let Some(home) = dirs::home_dir() {
        assert!(filesystem::validate_root(&home).is_err());
        #[cfg(windows)]
        assert!(
            filesystem::validate_root(&PathBuf::from(home.to_string_lossy().to_uppercase()))
                .is_err()
        );
    }
}

#[cfg(windows)]
#[test]
fn junction_contents_are_preserved() {
    let root = fixture("junction");
    let cache = root.join("cache");
    let outside = root.join("outside");
    fs::create_dir_all(&cache).unwrap();
    fs::create_dir_all(&outside).unwrap();
    fs::write(outside.join("keep.txt"), b"keep").unwrap();
    let link = cache.join("linked");
    let quote = |p: &std::path::Path| format!("'{}'", p.display().to_string().replace('\'', "''"));
    let script = format!(
        "$ErrorActionPreference='Stop'; New-Item -ItemType Junction -Path {} -Target {} | Out-Null",
        quote(&link),
        quote(&outside)
    );
    let ps = crate::upstream::which("powershell").unwrap();
    assert!(crate::upstream::run_ok(
        &ps,
        &["-NoProfile", "-Command", &script],
        Duration::from_secs(20)
    ));
    let result = filesystem::inspect(&cache, None, true);
    assert_eq!(result.kept, 1);
    assert_eq!(fs::read(outside.join("keep.txt")).unwrap(), b"keep");
    assert!(filesystem::validate_root(&link).is_err());
}
