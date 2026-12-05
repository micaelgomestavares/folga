//! Query and empty the same fixed-drive list; use Shell APIs, never delete $Recycle.Bin.
use std::path::PathBuf;

pub fn drives() -> Vec<PathBuf> {
    sysinfo::Disks::new_with_refreshed_list()
        .list()
        .iter()
        .filter(|d| !d.is_removable())
        .map(|d| d.mount_point().to_path_buf())
        .collect()
}

#[cfg(windows)]
pub fn size(drives: &[PathBuf]) -> Result<(u64, u64), String> {
    use windows_sys::Win32::UI::Shell::{SHQueryRecycleBinW, SHQUERYRBINFO};
    let mut total = (0, 0);
    let mut readable = false;
    for drive in drives {
        let root: Vec<u16> = drive
            .as_os_str()
            .to_string_lossy()
            .encode_utf16()
            .chain(Some(0))
            .collect();
        let mut info = SHQUERYRBINFO {
            cbSize: std::mem::size_of::<SHQUERYRBINFO>() as u32,
            i64Size: 0,
            i64NumItems: 0,
        };
        // SAFETY: root is NUL-terminated; info has the correct size and lifetime.
        if unsafe { SHQueryRecycleBinW(root.as_ptr(), &mut info) } == 0 {
            readable = true;
            total.0 += info.i64Size.max(0) as u64;
            total.1 += info.i64NumItems.max(0) as u64;
        } else {
            return Err(format!("Não foi possível ler a Lixeira de {}. A limpeza foi desabilitada para não incluir discos sem análise.", drive.display()));
        }
    }
    readable
        .then_some(total)
        .ok_or_else(|| "Não foi possível ler a Lixeira.".into())
}

#[cfg(windows)]
pub fn empty(drives: &[PathBuf]) -> Result<(), String> {
    use windows_sys::Win32::UI::Shell::{
        SHEmptyRecycleBinW, SHERB_NOCONFIRMATION, SHERB_NOPROGRESSUI, SHERB_NOSOUND,
    };
    for drive in drives {
        let root: Vec<u16> = drive
            .as_os_str()
            .to_string_lossy()
            .encode_utf16()
            .chain(Some(0))
            .collect();
        // SAFETY: no owner window; the selected drive is NUL-terminated.
        let hr = unsafe {
            SHEmptyRecycleBinW(
                std::ptr::null_mut(),
                root.as_ptr(),
                SHERB_NOCONFIRMATION | SHERB_NOPROGRESSUI | SHERB_NOSOUND,
            )
        };
        if hr != 0 && hr as u32 != 0x8000_FFFF {
            return Err(format!(
                "O Windows não esvaziou a Lixeira de {} (0x{:08X}).",
                drive.display(),
                hr as u32
            ));
        }
    }
    Ok(())
}

#[cfg(not(windows))]
pub fn size(_: &[PathBuf]) -> Result<(u64, u64), String> {
    Err("Disponível no Windows.".into())
}
#[cfg(not(windows))]
pub fn empty(_: &[PathBuf]) -> Result<(), String> {
    Err("Disponível no Windows.".into())
}
