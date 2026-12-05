//! Small helpers shared by every module: running tools without a console
//! window, finding them on PATH, and measuring or emptying folders.

use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};
use std::sync::mpsc;
use std::time::Duration;

/// Running inside a Flatpak sandbox. Tools (npm, docker, ps, pkexec) live on
/// the host there, so commands go through `flatpak-spawn --host`, and
/// processes and ports are read from the host.
pub fn in_flatpak() -> bool {
    cfg!(target_os = "linux")
        && (std::env::var_os("FLATPAK_ID").is_some() || Path::new("/.flatpak-info").exists())
}

/// A `Command` that never flashes a console window on Windows, and runs on
/// the host when inside a Flatpak.
pub fn command(program: impl AsRef<std::ffi::OsStr>) -> Command {
    #[allow(unused_mut)]
    let mut c = if in_flatpak() {
        let mut h = Command::new("flatpak-spawn");
        h.arg("--host").arg(program);
        h
    } else {
        Command::new(program)
    };
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        const CREATE_NO_WINDOW: u32 = 0x0800_0000;
        c.creation_flags(CREATE_NO_WINDOW);
    }
    c
}

/// Find an executable on PATH, honouring PATHEXT on Windows so `npm` resolves
/// to `npm.cmd`.
pub fn which(name: &str) -> Option<PathBuf> {
    if in_flatpak() {
        // The sandbox's PATH holds only the runtime; ask the host's shell.
        let out = Command::new("flatpak-spawn")
            .args(["--host", "sh", "-c", "command -v \"$1\"", "sh", name])
            .stdin(Stdio::null())
            .output()
            .ok()?;
        let p = String::from_utf8_lossy(&out.stdout).trim().to_string();
        return (out.status.success() && p.starts_with('/')).then(|| PathBuf::from(p));
    }
    let path = std::env::var_os("PATH")?;
    #[cfg(windows)]
    let exts: Vec<String> = std::env::var("PATHEXT")
        .unwrap_or_else(|_| ".COM;.EXE;.BAT;.CMD".into())
        .split(';')
        .filter(|e| !e.is_empty())
        .map(|e| e.to_ascii_lowercase())
        .collect();
    for dir in std::env::split_paths(&path) {
        #[cfg(windows)]
        {
            for ext in &exts {
                let p = dir.join(format!("{name}{ext}"));
                if p.is_file() {
                    return Some(p);
                }
            }
        }
        #[cfg(not(windows))]
        {
            let p = dir.join(name);
            if p.is_file() {
                return Some(p);
            }
        }
    }
    None
}

/// Run a program and return trimmed stdout (falling back to stderr), or None
/// if it is missing, fails, or takes longer than `timeout`.
pub fn run_capture(program: &Path, args: &[&str], timeout: Duration) -> Option<String> {
    let child = command(program)
        .args(args)
        .stdin(Stdio::null())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .spawn()
        .ok()?;
    let (tx, rx) = mpsc::channel();
    let pid = child.id();
    std::thread::spawn(move || {
        let _ = tx.send(child.wait_with_output());
    });
    match rx.recv_timeout(timeout) {
        Ok(Ok(out)) if out.status.success() => {
            let text = if out.stdout.is_empty() {
                out.stderr
            } else {
                out.stdout
            };
            Some(decode(&text).trim().to_string())
        }
        _ => {
            kill_pid(pid);
            None
        }
    }
}

/// Run a program to completion and report whether it exited cleanly.
pub fn run_ok(program: &Path, args: &[&str], timeout: Duration) -> bool {
    let Ok(mut child) = command(program)
        .args(args)
        .stdin(Stdio::null())
        .stdout(Stdio::null())
        .stderr(Stdio::null())
        .spawn()
    else {
        return false;
    };
    let start = std::time::Instant::now();
    loop {
        match child.try_wait() {
            Ok(Some(status)) => return status.success(),
            Ok(None) if start.elapsed() < timeout => std::thread::sleep(Duration::from_millis(100)),
            _ => {
                let _ = child.kill();
                return false;
            }
        }
    }
}

fn kill_pid(pid: u32) {
    let mut sys = sysinfo::System::new();
    let p = sysinfo::Pid::from_u32(pid);
    sys.refresh_processes(sysinfo::ProcessesToUpdate::Some(&[p]), true);
    if let Some(proc_) = sys.process(p) {
        proc_.kill();
    }
}

/// Some Windows tools (wsl.exe) write UTF-16LE. Detect it by the NUL bytes.
pub fn decode(bytes: &[u8]) -> String {
    let nuls = bytes.iter().filter(|b| **b == 0).count();
    if bytes.len() >= 4 && nuls * 3 > bytes.len() {
        let units: Vec<u16> = bytes
            .chunks_exact(2)
            .map(|c| u16::from_le_bytes([c[0], c[1]]))
            .collect();
        String::from_utf16_lossy(&units).replace('\u{feff}', "")
    } else {
        String::from_utf8_lossy(bytes).into_owned()
    }
}
