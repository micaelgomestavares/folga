import type { ReactNode } from "react";
import { motion } from "motion/react";
import { Monitor, Moon, Sun } from "lucide-react";
import { AboutCard } from "@/components/About";
import { EASE_OUT, useMotionEnabled } from "@/components/FolgaMotion";
import { Card, PageHeader, Switch } from "@/components/ui";
import { cn } from "@/lib/format";
import { ACCENTS, useSettings, type ThemeMode } from "@/lib/settings";
import { text } from "@/lib/i18n";

export function SettingsPage() {
	const { settings, set } = useSettings();
	const motionOn = useMotionEnabled();
	const t = (key: Parameters<typeof text>[1]) => text(settings.language, key);

	return (
		<div className="flex w-full flex-col gap-3.5">
			<PageHeader title={t("settingsTitle")} />

			<Card className="divide-y divide-border">
				<Row title={t("theme")}>
					<fieldset className="m-0 flex rounded-lg border border-border-strong p-0.5">
						<legend className="sr-only">{t("themeLegend")}</legend>
						{(
							[
								["light", t("light"), <Sun size={13} key="s" />],
								["dark", t("dark"), <Moon size={13} key="m" />],
								["system", t("system"), <Monitor size={13} key="o" />],
							] as [ThemeMode, string, ReactNode][]
						).map(([v, label, icon]) => {
							const active = settings.theme === v;
							return (
								<button
									key={v}
									type="button"
									aria-pressed={active}
									onClick={() => set("theme", v)}
									className={cn(
										"relative flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[12px] transition-colors",
										active
											? "font-medium text-accent"
											: "text-muted hover:text-text",
									)}
								>
									{active && (
										<motion.span
											layoutId="settings-theme-pill"
											aria-hidden="true"
											className="absolute inset-0 rounded-md bg-accent-soft"
											transition={
												motionOn
													? { duration: 0.18, ease: EASE_OUT }
													: { duration: 0 }
											}
										/>
									)}
									<span className="relative z-10 inline-flex items-center gap-1.5">
										{icon}
										{label}
									</span>
								</button>
							);
						})}
					</fieldset>
				</Row>

				<Row title={t("accent")}>
					<div className="flex flex-wrap items-center gap-2">
						{ACCENTS.map((a) => {
							const active =
								settings.accent.toLowerCase() === a.hex.toLowerCase();
							return (
								<button
									key={a.hex}
									type="button"
									aria-label={settings.language === "en-US" ? a.nameEn : a.name}
									aria-pressed={active}
									onClick={() => set("accent", a.hex)}
									className="h-5 w-5 rounded-full transition-transform duration-150 hover:scale-110 active:scale-95"
									style={{
										background: a.hex,
										boxShadow: active
											? `0 0 0 2px var(--surface), 0 0 0 4px ${a.hex}`
											: undefined,
									}}
								/>
							);
						})}
						<input
							type="color"
							aria-label={t("customAccent")}
							value={settings.accent}
							onChange={(e) => set("accent", e.target.value)}
							className="ml-1 h-6 w-7 cursor-pointer rounded border-0 bg-transparent p-0"
						/>
					</div>
				</Row>

				<Row title={t("reduceMotion")}>
					<Switch
						checked={settings.reduceMotion}
						onChange={(v) => set("reduceMotion", v)}
						label={t("reduceMotion")}
					/>
				</Row>

				<Row title={t("language")}>
					<div className="flex gap-1 rounded-lg border border-border-strong p-0.5">
						<button
							type="button"
							aria-pressed={settings.language === "pt-BR"}
							onClick={() => set("language", "pt-BR")}
							className={cn(
								"h-7 rounded-md px-3 text-[12px]",
								settings.language === "pt-BR"
									? "bg-accent-soft font-semibold text-accent"
									: "text-muted hover:text-text",
							)}
						>
							Português
						</button>
						<button
							type="button"
							aria-pressed={settings.language === "en-US"}
							onClick={() => set("language", "en-US")}
							className={cn(
								"h-7 rounded-md px-3 text-[12px]",
								settings.language === "en-US"
									? "bg-accent-soft font-semibold text-accent"
									: "text-muted hover:text-text",
							)}
						>
							English
						</button>
					</div>
				</Row>
			</Card>

			<AboutCard />
		</div>
	);
}

function Row({ title, children }: { title: string; children: ReactNode }) {
	return (
		<div className="flex flex-wrap items-center justify-between gap-4 px-4 py-3">
			<div className="text-[13px] font-medium">{title}</div>
			{children}
		</div>
	);
}
