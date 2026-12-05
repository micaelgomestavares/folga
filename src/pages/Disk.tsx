import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Package, RefreshCw, Trash2 } from "lucide-react";
import { CacheRow } from "@/components/CacheRow";
import {
	EASE_OUT,
	FolgaStageEmblem,
	useMotionEnabled,
} from "@/components/FolgaMotion";
import {
	ScanningActiveRow,
	ScanProgressStrip,
} from "@/components/ScanProgress";
import {
	AnimatedNumber,
	Button,
	Card,
	Checkbox,
	Empty,
	PageHeader,
	SearchField,
} from "@/components/ui";
import type { CacheGroup } from "@/lib/api";
import { BrandIcon } from "@/lib/brands";
import { bytes, cn } from "@/lib/format";
import { ecoLabel } from "@/lib/i18n";
import { useStore } from "@/lib/store";
import { useSettings } from "@/lib/settings";
import { text, type TranslationKey, type TranslationValues } from "@/lib/i18n";

export function DiskPage({ section }: { section: CacheGroup }) {
	const {
		caches: allCaches,
		scanningGroup,
		scanTotal,
		scanningTarget,
		cleaningBusy,
		scannedAt,
		scan,
		selected,
		toggleSelect,
		setSelectedIds,
		openReview,
		cleaning,
	} = useStore();
	const motionOn = useMotionEnabled();
	const { settings } = useSettings();
	const t = (key: TranslationKey, values?: TranslationValues) =>
		text(settings.language, key, values);
	const [filter, setFilter] = useState<string | null>(null);
	const [query, setQuery] = useState("");
	const [openId, setOpenId] = useState<string | null>(null);
	const [ctaHovered, setCtaHovered] = useState(false);
	const [stageHovered, setStageHovered] = useState(false);

	const scanning = scanningGroup === section;
	const hasScanned = scannedAt[section] != null;
	const expectedCount = section === "packages" ? 9 : 3;

	const sectionCaches = useMemo(
		() => allCaches.filter((c) => c.group === section),
		[allCaches, section],
	);

	const ecos = useMemo(
		() => [null, ...new Set(sectionCaches.map((c) => c.eco))],
		[sectionCaches],
	);

	const shown = useMemo(
		() =>
			sectionCaches.filter(
				(c) =>
					(filter === null || c.eco === filter) &&
					`${c.name} ${c.eco}`
						.toLocaleLowerCase()
						.includes(query.toLocaleLowerCase()),
			),
		[sectionCaches, filter, query],
	);

	const found = sectionCaches.filter((c) => c.available && c.bytes > 0);
	const total = sectionCaches.reduce((n, c) => n + c.bytes, 0);
	const max = Math.max(1, ...sectionCaches.map((c) => c.bytes));

	const safeShown = shown.filter((c) => c.available && !c.destructive);
	const allSafeShownSelected =
		safeShown.length > 0 && safeShown.every((c) => selected.has(c.id));
	const someSafeShownSelected =
		!allSafeShownSelected && safeShown.some((c) => selected.has(c.id));

	const sectionSelected = sectionCaches.filter(
		(c) => selected.has(c.id) && c.available,
	);
	const sectionSelectedBytes = sectionSelected.reduce((n, c) => n + c.bytes, 0);
	const hasDestructiveSelected = sectionSelected.some((c) => c.destructive);

	const activeSectionTarget =
		scanning &&
		scanningTarget?.group === section &&
		!sectionCaches.some((c) => c.id === scanningTarget.id)
			? scanningTarget
			: null;

	return (
		<div className="flex max-h-full flex-col gap-3.5">
			<PageHeader
				title={section === "packages" ? t("packagesTitle") : t("windowsTitle")}
				lede={
					scanning ? (
						t("scanProgress", {
							done: sectionCaches.length,
							total: scanTotal,
						})
					) : hasScanned || sectionCaches.length > 0 ? (
						<>
							<AnimatedNumber value={total} format={(n) => bytes(n)} />{" "}
							{found.length === 1
								? t("oneLocation")
								: t("manyLocations", { count: found.length })}
						</>
					) : section === "packages" ? (
						t("packagesDescription")
					) : (
						t("windowsDescription")
					)
				}
				actions={
					<Button
						variant="primary"
						loading={scanning}
						icon={<RefreshCw size={14} />}
						disabled={Boolean(scanningGroup) || cleaningBusy}
						onMouseEnter={() => setCtaHovered(true)}
						onMouseLeave={() => setCtaHovered(false)}
						onFocus={() => setCtaHovered(true)}
						onBlur={() => setCtaHovered(false)}
						onClick={() => void scan(section)}
					>
						{scanning
							? t("analyzingProgress", {
									done: sectionCaches.length,
									total: scanTotal,
								})
							: t("analyze")}
					</Button>
				}
			/>

			<AnimatePresence initial={false}>
				{scanning && (
					<ScanProgressStrip
						done={sectionCaches.length}
						total={scanTotal}
						target={activeSectionTarget ?? scanningTarget}
						foundBytes={total}
					/>
				)}
			</AnimatePresence>

			{section === "packages" && sectionCaches.length > 0 && (
				<div className="flex flex-wrap items-center justify-between gap-2">
					<div className="flex flex-wrap items-center gap-1.5">
						{ecos.map((e) => {
							const active = filter === e;
							const label =
								e === null ? t("all") : ecoLabel(settings.language, e);
							return (
								<button
									key={e ?? "all"}
									type="button"
									onClick={() => setFilter(e)}
									aria-pressed={active}
									className={cn(
										"relative flex h-7 items-center gap-1.5 rounded-full border px-3 text-[12px] font-medium transition-colors duration-150",
										active
											? "border-text text-bg"
											: "border-border-strong bg-surface/85 text-muted hover:border-subtle hover:text-text",
									)}
								>
									{active && (
										<motion.span
											layoutId={`eco-pill-${section}`}
											aria-hidden="true"
											className="absolute inset-0 rounded-full bg-text"
											transition={
												motionOn
													? { duration: 0.2, ease: EASE_OUT }
													: { duration: 0 }
											}
										/>
									)}
									<span className="relative z-10 inline-flex items-center gap-1.5">
										{e !== null && (
											<BrandIcon name={e} size={12} mono={active} />
										)}
										{label}
									</span>
								</button>
							);
						})}
					</div>

					<SearchField
						value={query}
						onChange={setQuery}
						placeholder={t("filter")}
						label={t("filter")}
						className="w-full sm:w-[200px]"
					/>
				</div>
			)}

			<Card className="flex min-h-0 flex-col overflow-hidden">
				<div className="mono flex shrink-0 items-center gap-3 border-b border-border px-3.5 py-2.5 text-[10.5px] tracking-[0.06em] text-subtle uppercase sm:px-4">
					<Checkbox
						label={t("selectVisible")}
						checked={allSafeShownSelected}
						indeterminate={someSafeShownSelected}
						disabled={safeShown.length === 0 || scanning}
						onChange={(v) => {
							const next = new Set(selected);
							for (const c of safeShown) {
								if (v) next.add(c.id);
								else next.delete(c.id);
							}
							setSelectedIds(next);
						}}
					/>
					<span>{t("item")}</span>
					<span className="ml-auto">{t("size")}</span>
				</div>

				{scanning || shown.length > 0 ? (
					<ul className="m-0 min-h-0 flex-1 list-none overflow-y-auto p-0">
						{shown.map((c) => (
							<CacheRow
								key={c.id}
								c={c}
								max={max}
								selected={selected.has(c.id)}
								onToggle={(v) => toggleSelect(c.id, v)}
								expanded={openId === c.id}
								onExpand={() => setOpenId(openId === c.id ? null : c.id)}
								status={cleaning[c.id]}
							/>
						))}
						{scanning && filter === null && !query && (
							<ScanningActiveRow
								target={activeSectionTarget}
								remainingCount={Math.max(
									0,
									expectedCount - sectionCaches.length,
								)}
							/>
						)}
					</ul>
				) : (
					// biome-ignore lint/a11y/noStaticElementInteractions: apenas sincroniza animação decorativa ao passar o ponteiro
					<div
						onMouseEnter={() => setStageHovered(true)}
						onMouseLeave={() => setStageHovered(false)}
						className="flex items-center justify-center py-4"
					>
						<Empty
							icon={
								!hasScanned ? (
									<FolgaStageEmblem
										section={section}
										engaged={ctaHovered || stageHovered}
									/>
								) : section === "packages" ? (
									<Package size={24} />
								) : (
									<Trash2 size={24} />
								)
							}
							title={
								!hasScanned
									? section === "packages"
										? t("emptyPackages")
										: t("emptyWindows")
									: t("noItemsFound")
							}
						>
							{!hasScanned ? t("readDoesNotDelete") : t("adjustFilters")}
						</Empty>
					</div>
				)}

				<div
					className={cn(
						"flex shrink-0 flex-wrap items-center justify-between gap-2 border-t px-4 py-2.5 transition-colors duration-150",
						sectionSelected.length > 0
							? hasDestructiveSelected
								? "border-danger/30 bg-danger-soft/35"
								: "border-accent/25 bg-accent-soft/35"
							: "border-border bg-surface-2/80",
					)}
				>
					<span className="mono flex items-center gap-2 text-[12.5px]">
						<motion.span
							aria-hidden="true"
							initial={false}
							animate={{
								scale: sectionSelected.length > 0 ? 1 : 0.65,
								opacity: sectionSelected.length > 0 ? 1 : 0.35,
							}}
							transition={
								motionOn ? { duration: 0.18, ease: EASE_OUT } : { duration: 0 }
							}
							className={cn(
								"h-2 w-2 rounded-full",
								sectionSelected.length > 0
									? hasDestructiveSelected
										? "bg-danger"
										: "bg-accent"
									: "bg-subtle",
							)}
						/>
						<span>
							{sectionSelected.length}{" "}
							{t(sectionSelected.length === 1 ? "selected" : "selectedPlural")}{" "}
							·{" "}
							<span
								className={cn(
									sectionSelected.length > 0 &&
										(hasDestructiveSelected
											? "font-semibold text-danger"
											: "font-semibold text-accent"),
								)}
							>
								<AnimatedNumber
									value={sectionSelectedBytes}
									format={(n) => bytes(n)}
								/>
							</span>
						</span>
					</span>
					<Button
						variant={hasDestructiveSelected ? "danger" : "primary"}
						size="sm"
						className="h-[30px] px-3"
						icon={<Trash2 size={14} />}
						disabled={
							!sectionSelected.length || Boolean(scanningGroup) || cleaningBusy
						}
						onClick={() => openReview(section)}
					>
						{t("reviewSelection")}
					</Button>
				</div>
			</Card>
		</div>
	);
}
