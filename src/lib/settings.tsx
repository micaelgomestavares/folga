import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useRef,
	useState,
	type ReactNode,
} from "react";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { api } from "./api";

export type ThemeMode = "light" | "dark" | "system";
export type Language = "pt-BR" | "en-US";

export type Settings = {
	theme: ThemeMode;
	accent: string;
	reduceMotion: boolean;
	language: Language;
};

export const ACCENTS: { name: string; nameEn: string; hex: string }[] = [
	{ name: "Cobalto Folga", nameEn: "Folga Cobalt", hex: "#245bff" },
	{ name: "Marinho", nameEn: "Navy", hex: "#1e3a8a" },
	{ name: "Violeta", nameEn: "Violet", hex: "#6d28d9" },
	{ name: "Turquesa", nameEn: "Turquoise", hex: "#0f766e" },
	{ name: "Âmbar", nameEn: "Amber", hex: "#b45309" },
	{ name: "Carmim", nameEn: "Crimson", hex: "#ad342d" },
];

const DEFAULTS: Settings = {
	theme: "light",
	accent: ACCENTS[0].hex,
	reduceMotion: false,
	language: "pt-BR",
};

const KEY = "folga-settings";

function load(): Settings {
	try {
		const legacyTheme = localStorage.getItem("folga-theme");
		const raw = JSON.parse(localStorage.getItem(KEY) || "{}");
		return {
			...DEFAULTS,
			...(legacyTheme === "dark" || legacyTheme === "light"
				? { theme: legacyTheme }
				: {}),
			...raw,
		};
	} catch {
		return DEFAULTS;
	}
}

type SettingsContextValue = {
	settings: Settings;
	set: <K extends keyof Settings>(k: K, v: Settings[K]) => void;
	dark: boolean;
	toggleDark: () => void;
};

const SettingsCtx = createContext<SettingsContextValue | null>(null);

const prefersDark = () =>
	typeof window !== "undefined" &&
	window.matchMedia("(prefers-color-scheme: dark)").matches;

function withTransition(fn: () => void, reduce: boolean) {
	const doc = document as Document & {
		startViewTransition?: (cb: () => void) => {
			ready?: Promise<unknown>;
			finished?: Promise<unknown>;
		};
	};
	if (
		!reduce &&
		doc.startViewTransition &&
		!window.matchMedia("(prefers-reduced-motion: reduce)").matches
	) {
		try {
			const vt = doc.startViewTransition(fn);
			vt?.ready?.catch(() => {});
			vt?.finished?.catch(() => {});
		} catch {
			fn();
		}
	} else {
		fn();
	}
}

export function SettingsProvider({ children }: { children: ReactNode }) {
	const [settings, setSettings] = useState<Settings>(load);
	const [systemDark, setSystemDark] = useState(prefersDark);
	const mountedRef = useRef(false);
	const dark =
		settings.theme === "dark" || (settings.theme === "system" && systemDark);

	useEffect(() => {
		const mq = window.matchMedia("(prefers-color-scheme: dark)");
		const onChange = () => setSystemDark(mq.matches);
		mq.addEventListener("change", onChange);
		return () => mq.removeEventListener("change", onChange);
	}, []);

	useEffect(() => {
		try {
			localStorage.setItem(KEY, JSON.stringify(settings));
			localStorage.setItem("folga-theme", dark ? "dark" : "light");
		} catch {
			/* storage indisponível */
		}
	}, [settings, dark]);

	useEffect(() => {
		document.documentElement.style.setProperty(
			"--accent-base",
			settings.accent,
		);
	}, [settings.accent]);

	useEffect(() => {
		document.documentElement.lang = settings.language;
	}, [settings.language]);

	useEffect(() => {
		document.documentElement.classList.toggle(
			"reduce-motion",
			settings.reduceMotion,
		);
	}, [settings.reduceMotion]);

	useEffect(() => {
		const applyTheme = () => {
			document.documentElement.classList.toggle("dark", dark);
			document.documentElement.dataset.theme = dark ? "dark" : "light";
		};
		if (!mountedRef.current) {
			mountedRef.current = true;
			applyTheme();
		} else {
			withTransition(applyTheme, settings.reduceMotion);
		}
		if (api.inTauri) {
			try {
				void getCurrentWindow()
					.setTheme(dark ? "dark" : "light")
					.catch(() => {});
			} catch {
				/* ambiente de teste IPC sem metadados de janela nativa */
			}
		}
	}, [dark, settings.reduceMotion]);

	const set = useCallback(<K extends keyof Settings>(k: K, v: Settings[K]) => {
		setSettings((s) => ({ ...s, [k]: v }));
	}, []);

	const toggleDark = useCallback(() => {
		setSettings((s) => ({ ...s, theme: dark ? "light" : "dark" }));
	}, [dark]);

	return (
		<SettingsCtx.Provider value={{ settings, set, dark, toggleDark }}>
			{children}
		</SettingsCtx.Provider>
	);
}

export function useSettings() {
	const ctx = useContext(SettingsCtx);
	if (!ctx) throw new Error("useSettings fora do SettingsProvider");
	return ctx;
}
