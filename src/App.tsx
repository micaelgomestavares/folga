import { useEffect, type ReactNode } from "react";
import {
	AnimatePresence,
	MotionConfig,
	motion,
	useReducedMotion,
} from "motion/react";
import { CleanDialog } from "./components/CleanDialog";
import { HalftoneBackdrop } from "./components/HalftoneBackdrop";
import { PAGE_ORDER, Sidebar, StatusBar } from "./components/Shell";
import { TitleBar } from "./components/TitleBar";
import { NoticeBanner, Toaster } from "./components/ui";
import { SettingsProvider, useSettings } from "./lib/settings";
import { type Page, StoreProvider, useStore } from "./lib/store";
import { DiskPage } from "./pages/Disk";
import { HistoryPage } from "./pages/History";
import { SettingsPage } from "./pages/Settings";

const STARTUP_DURATION_MS = 2600;

function FolgaShell() {
	const { settings } = useSettings();
	const { page, setPage } = useStore();
	const osReduce = useReducedMotion();
	const reduce = settings.reduceMotion || Boolean(osReduce);

	useEffect(() => {
		const onKey = (e: KeyboardEvent) => {
			if (!(e.ctrlKey || e.metaKey)) return;
			const n = Number(e.key);
			if (n >= 1 && n <= PAGE_ORDER.length) {
				e.preventDefault();
				setPage(PAGE_ORDER[n - 1]);
			}
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [setPage]);

	useEffect(() => {
		const startup = document.getElementById("startup");
		if (!startup) return;
		if (reduce) {
			startup.remove();
			return;
		}

		const onTransitionEnd = (event: TransitionEvent) => {
			if (event.target === startup && event.propertyName === "opacity") {
				if (fallbackTimeout !== undefined) {
					window.clearTimeout(fallbackTimeout);
				}
				startup.remove();
			}
		};
		let fallbackTimeout: number | undefined;
		startup.addEventListener("transitionend", onTransitionEnd);
		const frame = window.requestAnimationFrame(() =>
			startup.classList.add("is-loading"),
		);
		const revealTimeout = window.setTimeout(() => {
			startup.classList.add("is-ready");
			fallbackTimeout = window.setTimeout(() => startup.remove(), 500);
		}, STARTUP_DURATION_MS);
		return () => {
			window.cancelAnimationFrame(frame);
			window.clearTimeout(revealTimeout);
			if (fallbackTimeout !== undefined) {
				window.clearTimeout(fallbackTimeout);
			}
			startup.removeEventListener("transitionend", onTransitionEnd);
		};
	}, [reduce]);

	const views: Record<Page, ReactNode> = {
		packages: <DiskPage key="packages" section="packages" />,
		windows: <DiskPage key="windows" section="windows" />,
		history: <HistoryPage />,
		settings: <SettingsPage />,
	};

	return (
		<MotionConfig reducedMotion={settings.reduceMotion ? "always" : "user"}>
			<div className="relative flex min-h-screen flex-col bg-bg text-text md:h-full md:min-h-0">
				<HalftoneBackdrop />
				<TitleBar />
				<div className="relative z-10 flex min-h-0 flex-1 flex-col md:flex-row">
					<Sidebar page={page} go={setPage} />
					<main
						id="inicio"
						className="relative min-w-0 flex-1 overflow-x-hidden md:overflow-hidden"
					>
						{reduce ? (
							<div className="px-4 py-4 sm:px-[24px] sm:py-[20px] md:absolute md:inset-0 md:overflow-y-auto">
								<NoticeBanner />
								{views[page]}
							</div>
						) : (
							<AnimatePresence mode="wait" initial={false}>
								<motion.div
									key={page}
									className="px-4 py-4 sm:px-[24px] sm:py-[20px] md:absolute md:inset-0 md:overflow-y-auto"
									initial={{ opacity: 0, y: 6 }}
									animate={{ opacity: 1, y: 0 }}
									exit={{ opacity: 0, y: -4 }}
									transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
								>
									<NoticeBanner />
									{views[page]}
								</motion.div>
							</AnimatePresence>
						)}
					</main>
				</div>
				<StatusBar />
				<Toaster />
				<CleanDialog />
			</div>
		</MotionConfig>
	);
}

export default function App() {
	return (
		<SettingsProvider>
			<StoreProvider>
				<FolgaShell />
			</StoreProvider>
		</SettingsProvider>
	);
}
