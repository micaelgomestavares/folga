import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

type StoredPreferences = {
	theme?: unknown;
	language?: unknown;
	accent?: unknown;
};

function prepareStartup() {
	const splash = document.getElementById("startup");
	if (!splash) return;

	try {
		const saved = JSON.parse(
			window.localStorage.getItem("folga-settings") || "{}",
		) as StoredPreferences;
		const language = saved.language === "en-US" ? "en-US" : "pt-BR";
		document.documentElement.lang = language;
		const legacyTheme = window.localStorage.getItem("folga-theme");
		const theme =
			saved.theme === "light" ||
			saved.theme === "dark" ||
			saved.theme === "system"
				? saved.theme
				: legacyTheme === "light" || legacyTheme === "dark"
					? legacyTheme
					: "light";
		const dark =
			theme === "dark" ||
			(theme === "system" &&
				window.matchMedia("(prefers-color-scheme: dark)").matches);
		document.documentElement.classList.toggle("dark", dark);
		document.documentElement.dataset.theme = dark ? "dark" : "light";

		if (
			typeof saved.accent === "string" &&
			/^#[\da-f]{6}$/i.test(saved.accent)
		) {
			document.documentElement.style.setProperty("--boot-accent", saved.accent);
		}

		if (language === "en-US") {
			splash.setAttribute("aria-label", "Loading Folga");
		}
	} catch {
		// The HTML splash remains usable with its Portuguese light-theme defaults.
	}
}

prepareStartup();

const root = document.getElementById("root");
if (root) {
	ReactDOM.createRoot(root).render(
		<React.StrictMode>
			<App />
		</React.StrictMode>,
	);
}
