import type { ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
	Clock3,
	Monitor,
	Moon,
	Package,
	Settings,
	Sun,
	Trash2,
} from "lucide-react";
import { bytes, cn } from "@/lib/format";
import { text } from "@/lib/i18n";
import { useSettings, type ThemeMode } from "@/lib/settings";
import { type Page, useStore } from "@/lib/store";
import {
	EASE_OUT,
	FolgaGlyphLoader,
	StrokeCheckIcon,
	useMotionEnabled,
} from "./FolgaMotion";

type NavItem = { id: Page; label: string; icon: ReactNode };

export const PAGE_ORDER: Page[] = [
	"packages",
	"windows",
	"history",
	"settings",
];

export function Sidebar({ page, go }: { page: Page; go: (p: Page) => void }) {
	const { caches, scanningGroup, results } = useStore();
	const { settings, set } = useSettings();
	const motionOn = useMotionEnabled();
	const t = (key: Parameters<typeof text>[1]) => text(settings.language, key);
	const MAIN_ITEMS: NavItem[] = [
		{ id: "packages", label: t("packages"), icon: <Package size={15} /> },
		{ id: "windows", label: t("windows"), icon: <Trash2 size={15} /> },
		{ id: "history", label: t("history"), icon: <Clock3 size={15} /> },
	];

	const pkgBytes = caches
		.filter((c) => c.group === "packages")
		.reduce((n, c) => n + c.bytes, 0);
	const winBytes = caches
		.filter((c) => c.group === "windows")
		.reduce((n, c) => n + c.bytes, 0);
	const totalFreed = results.reduce((n, r) => n + r.freed, 0);

	const badges: Partial<Record<Page, ReactNode>> = {
		packages:
			scanningGroup === "packages" && !pkgBytes ? (
				<FolgaGlyphLoader size={12} />
			) : pkgBytes ? (
				bytes(pkgBytes, 0)
			) : null,
		windows:
			scanningGroup === "windows" && !winBytes ? (
				<FolgaGlyphLoader size={12} />
			) : winBytes ? (
				bytes(winBytes, 0)
			) : null,
		history: totalFreed ? bytes(totalFreed, 0) : null,
	};

	const renderRow = (n: NavItem) => {
		const on = n.id === page;
		return (
			<button
				key={n.id}
				type="button"
				aria-current={on ? "page" : undefined}
				onClick={() => go(n.id)}
				className={cn(
					"group relative flex h-8 w-full shrink-0 items-center gap-2.5 rounded-[7px] px-2.5 text-left text-[13px] transition-colors duration-150",
					on
						? "font-semibold text-accent"
						: "text-muted hover:bg-hover/65 hover:text-text",
				)}
			>
				{on && (
					<motion.span
						layoutId="nav-active"
						className="absolute inset-0 rounded-[7px] bg-accent-soft"
						transition={
							motionOn ? { duration: 0.2, ease: EASE_OUT } : { duration: 0 }
						}
					/>
				)}
				<span className="relative transition-transform duration-150 ease-out group-active:scale-95">
					{n.icon}
				</span>
				<span className="relative min-w-0 flex-1 truncate">{n.label}</span>
				<AnimatePresence mode="wait" initial={false}>
					{badges[n.id] && (
						<motion.span
							key={String(badges[n.id])}
							initial={motionOn ? { opacity: 0, y: 2 } : false}
							animate={{ opacity: 1, y: 0 }}
							exit={
								motionOn
									? { opacity: 0, y: -2, transition: { duration: 0.08 } }
									: undefined
							}
							transition={
								motionOn ? { duration: 0.14, ease: EASE_OUT } : { duration: 0 }
							}
							className={cn(
								"mono relative shrink-0 text-[11px]",
								on ? "text-accent" : "text-subtle",
							)}
						>
							{badges[n.id]}
						</motion.span>
					)}
				</AnimatePresence>
			</button>
		);
	};

	return (
		<>
			<nav
				aria-label={t("sections")}
				className="relative z-10 hidden w-[224px] shrink-0 flex-col gap-0.5 overflow-y-auto border-r border-border bg-surface/90 px-3 py-3 md:flex"
			>
				{MAIN_ITEMS.map(renderRow)}
				<div className="flex-1" />
				<div className="mb-1 rounded-lg border border-border-strong/80 bg-surface-2/55 p-3">
					<div className="mb-2 text-[10.5px] font-semibold text-subtle">
						{t("theme")}
					</div>
					{/* slop-lint-disable-next-line three-col-grid: Segmented control for three theme modes, not a feature-card grid. */}
					<div className="grid grid-cols-3 gap-1.5">
						{(["light", "dark", "system"] as ThemeMode[]).map((theme) => {
							const active = settings.theme === theme;
							const label =
								theme === "light"
									? t("light")
									: theme === "dark"
										? t("dark")
										: t("system");
							const Icon =
								theme === "light" ? Sun : theme === "dark" ? Moon : Monitor;
							return (
								<button
									key={theme}
									type="button"
									aria-pressed={active}
									onClick={() => set("theme", theme)}
									className={cn(
										"flex h-8 items-center justify-center gap-1 rounded-md text-[10.5px] transition-colors",
										active
											? "bg-accent-soft font-semibold text-accent"
											: "text-muted hover:bg-hover hover:text-text",
									)}
								>
									<Icon size={12} aria-hidden="true" />
									{label}
								</button>
							);
						})}
					</div>
				</div>
				<div className="mb-1 flex items-center justify-between gap-2 px-1 py-1.5">
					<span className="text-[12px] text-muted">{t("language")}</span>
					<div className="flex justify-end gap-1">
						<button
							type="button"
							aria-pressed={settings.language === "pt-BR"}
							onClick={() => set("language", "pt-BR")}
							className={cn(
								"inline-flex h-8 items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-2.5 text-[11px] transition-colors",
								settings.language === "pt-BR"
									? "bg-accent-soft font-semibold text-accent"
									: "text-muted hover:text-text",
							)}
						>
							<CountryFlag country="br" />
							PT
						</button>
						<button
							type="button"
							aria-pressed={settings.language === "en-US"}
							onClick={() => set("language", "en-US")}
							className={cn(
								"inline-flex h-8 items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-2.5 text-[11px] transition-colors",
								settings.language === "en-US"
									? "bg-accent-soft font-semibold text-accent"
									: "text-muted hover:text-text",
							)}
						>
							<CountryFlag country="us" />
							EN
						</button>
					</div>
				</div>
				{renderRow({
					id: "settings",
					label: t("settings"),
					icon: <Settings size={15} />,
				})}
			</nav>

			<nav
				aria-label={t("sections")}
				className="relative z-10 flex shrink-0 items-center gap-1 overflow-x-auto border-b border-border bg-surface/92 px-3 py-2 md:hidden"
			>
				{[
					...MAIN_ITEMS,
					{
						id: "settings" as Page,
						label: t("settings"),
						icon: <Settings size={14} />,
					},
				].map((item) => {
					const on = item.id === page;
					return (
						<button
							key={item.id}
							type="button"
							aria-current={on ? "page" : undefined}
							onClick={() => go(item.id)}
							className={cn(
								"relative flex h-7 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-[12px] font-medium transition-colors",
								on
									? "text-on-accent"
									: "bg-surface-2 text-muted hover:text-text",
							)}
						>
							{on && (
								<motion.span
									layoutId="mobile-nav-pill"
									aria-hidden="true"
									className="absolute inset-0 rounded-full bg-accent"
									transition={
										motionOn
											? { duration: 0.2, ease: EASE_OUT }
											: { duration: 0 }
									}
								/>
							)}
							<span className="relative z-10 inline-flex items-center gap-1.5">
								{item.icon}
								{item.label}
							</span>
						</button>
					);
				})}
			</nav>
		</>
	);
}

function CountryFlag({ country }: { country: "br" | "us" }) {
	return country === "br" ? (
		<svg
			aria-hidden="true"
			viewBox="0 0 20 14"
			className="h-[11px] w-4 shrink-0 overflow-hidden rounded-[2px]"
		>
			<rect width="20" height="14" fill="#16833b" />
			<path d="M10 1.5 18 7l-8 5.5L2 7z" fill="#ffdf45" />
			<circle cx="10" cy="7" r="2.6" fill="#2450a4" />
		</svg>
	) : (
		<svg
			aria-hidden="true"
			viewBox="0 0 20 14"
			className="h-[11px] w-4 shrink-0 overflow-hidden rounded-[2px]"
		>
			<rect width="20" height="14" fill="#fff" />
			<path
				d="M0 0h20v1.08H0zm0 2.16h20v1.08H0zm0 2.16h20V5.4H0zm0 2.16h20v1.08H0zm0 2.16h20v1.08H0zm0 2.16h20v1.08H0zm0 2.16h20v1.08H0z"
				fill="#c43b45"
			/>
			<rect width="8.5" height="7.55" fill="#254477" />
			<path
				d="m1 1 .35.8.85.05-.65.53.2.82L1 2.75l-.75.45.2-.82L-.2 1.85l.85-.05z"
				fill="#fff"
				transform="translate(1 1) scale(.7)"
			/>
			<circle cx="3" cy="2.5" r=".35" fill="#fff" />
			<circle cx="5" cy="2.5" r=".35" fill="#fff" />
			<circle cx="7" cy="2.5" r=".35" fill="#fff" />
			<circle cx="2" cy="4.3" r=".35" fill="#fff" />
			<circle cx="4" cy="4.3" r=".35" fill="#fff" />
			<circle cx="6" cy="4.3" r=".35" fill="#fff" />
			<circle cx="3" cy="6.1" r=".35" fill="#fff" />
			<circle cx="5" cy="6.1" r=".35" fill="#fff" />
			<circle cx="7" cy="6.1" r=".35" fill="#fff" />
		</svg>
	);
}

export function StatusBar() {
	const { activity } = useStore();
	const { settings } = useSettings();
	const motionOn = useMotionEnabled();
	const activityText = text(settings.language, activity.key, activity.values);
	const color = {
		idle: "text-subtle",
		busy: "text-accent",
		ok: "text-ok",
		error: "text-danger",
	}[activity.kind];

	return (
		<footer className="mono relative z-10 hidden h-7 shrink-0 items-center justify-between gap-4 overflow-hidden whitespace-nowrap border-t border-border bg-surface/92 px-3.5 text-[11px] text-subtle sm:flex">
			<span className={cn("flex min-w-0 items-center gap-1.5 truncate", color)}>
				{activity.kind === "busy" ? (
					<FolgaGlyphLoader size={12} />
				) : activity.kind === "ok" ? (
					<StrokeCheckIcon size={12} />
				) : (
					<span className="h-1.5 w-1.5 shrink-0 rounded-full bg-current" />
				)}
				<AnimatePresence mode="wait" initial={false}>
					<motion.span
						key={activityText}
						initial={motionOn ? { opacity: 0, y: 2 } : false}
						animate={{ opacity: 1, y: 0 }}
						exit={
							motionOn
								? { opacity: 0, y: -2, transition: { duration: 0.08 } }
								: undefined
						}
						transition={
							motionOn ? { duration: 0.14, ease: EASE_OUT } : { duration: 0 }
						}
						className="truncate"
					>
						{activityText}
					</motion.span>
				</AnimatePresence>
			</span>
			{/* slop-lint-disable-next-line version-footer: Installed version is useful in the utility status bar when identifying a build. */}
			<span>v0.1.0</span>
		</footer>
	);
}
