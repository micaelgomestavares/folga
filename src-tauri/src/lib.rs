mod engine;
mod filesystem;
mod recycle;
mod upstream;
#[cfg(test)]
mod verification;
use std::sync::Mutex;
use tauri::Manager;

#[tauri::command]
async fn scan_caches(
    app: tauri::AppHandle,
    group: Option<String>,
) -> Result<Vec<engine::Item>, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let state = app.state::<Mutex<engine::Engine>>();
        let mut engine = state
            .try_lock()
            .map_err(|_| "Já existe uma operação em andamento.".to_string())?;
        engine.scan_with_progress(group.as_deref(), Some(&app))
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
async fn clean_caches(
    app: tauri::AppHandle,
    ids: Vec<String>,
    confirmed: bool,
    recycle_confirmed: bool,
) -> Result<Vec<engine::CleanResult>, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let state = app.state::<Mutex<engine::Engine>>();
        let mut engine = state
            .try_lock()
            .map_err(|_| "Já existe uma operação em andamento.".to_string())?;
        engine.clean(ids, confirmed, recycle_confirmed, Some(&app))
    })
    .await
    .map_err(|e| e.to_string())?
}

pub fn run() {
    tauri::Builder::default()
        .manage(Mutex::new(engine::Engine::new()))
        .invoke_handler(tauri::generate_handler![scan_caches, clean_caches])
        .setup(|app| {
            let window = app
                .get_webview_window("main")
                .expect("Janela principal do Folga não foi configurada");
            window.hide()?;
            Ok(())
        })
        .on_page_load(|webview, payload| {
            if !matches!(payload.event(), tauri::webview::PageLoadEvent::Finished) {
                return;
            }

            if payload.url().scheme() == "about" {
                return;
            }

            if let Err(error) = webview.window().show() {
                eprintln!("Não foi possível exibir a janela do Folga: {error}");
            }
        })
        .run(tauri::generate_context!())
        .expect("Não foi possível iniciar o Folga");
}
