import { AnimatePresence, motion } from "motion/react";
import { ChevronDown } from "lucide-react";
import type { CacheItem, CleanProgressPayload } from "@/lib/api";
import { BrandIcon } from "@/lib/brands";
import { bytes, cn } from "@/lib/format";
import {
	cacheAbout,
	cacheMethod,
	cacheName,
	cacheWarning,
	ecoLabel,
	text,
	type TranslationKey,
} from "@/lib/i18n";
import { useSettings } from "@/lib/settings";
import {
	EASE_OUT,
	FolgaGlyphLoader,
	StrokeCheckIcon,
	useMotionEnabled,
} from "./FolgaMotion";
import { Badge, Bar, Checkbox, InfoTip } from "./ui";

export function CacheRow({
	c,
	max,
	selected,
	onToggle,
	expanded,
	onExpand,
	status,
}: {
	c: CacheItem;
	max: number;
	selected: boolean;
	onToggle: (v: boolean) => void;
	expanded?: boolean;
	onExpand?: () => void;
	status?: CleanProgressPayload;
}) {
	const motionOn = useMotionEnabled();
	const { settings } = useSettings();
	const t = (key: TranslationKey) => text(settings.language, key);
	const empty = !c.available || c.bytes === 0;
	const interactiveRow = c.available || Boolean(onExpand);
	const showEco = c.name.toLowerCase() !== c.eco.toLowerCase();
	const name = cacheName(settings.language, c.id, c.name);
	const about = cacheAbout(settings.language, c.id, c.about);
	const method = cacheMethod(settings.language, c.method);
	const warning = c.warning
		? cacheWarning(settings.language, c.warning)
		: undefined;

	const handleRowClick = (e: React.MouseEvent<HTMLDivElement>) => {
		if ((e.target as HTMLElement).closest("button, input, a")) return;
		if (c.available) {
			onToggle(!selected);
		} else if (onExpand) {
			onExpand();
		}
	};

	return (
		<motion.li
			layout="position"
			initial={motionOn ? { opacity: 0, y: 6 } : false}
			animate={{ opacity: 1, y: 0 }}
			transition={
				motionOn ? { duration: 0.2, ease: EASE_OUT } : { duration: 0 }
			}
			className={cn(
				"group/row relative border-t border-border first:border-t-0 transition-colors duration-150",
				selected && (c.destructive ? "bg-danger-soft/45" : "bg-accent-soft/55"),
				empty && !selected && "opacity-60",
			)}
		>
			<motion.span
				aria-hidden="true"
				initial={false}
				animate={{
					scaleY: selected ? 1 : 0,
					opacity: selected ? 1 : 0,
				}}
				transition={
					motionOn ? { duration: 0.18, ease: EASE_OUT } : { duration: 0 }
				}
				className={cn(
					"pointer-events-none absolute inset-y-1.5 left-0 w-[2.5px] rounded-r-full",
					c.destructive ? "bg-danger" : "bg-accent",
				)}
			/>

			{/* biome-ignore lint/a11y/noStaticElementInteractions lint/a11y/useKeyWithClickEvents: Checkbox e botão de detalhes internos atendem teclado */}
			<div
				onClick={handleRowClick}
				className={cn(
					"grid min-h-[46px] select-none grid-cols-[18px_20px_minmax(0,1fr)_82px_26px] items-center gap-2.5 px-3.5 py-1.5 transition-colors duration-150 sm:grid-cols-[18px_20px_minmax(0,1fr)_minmax(64px,120px)_88px_26px] sm:gap-3 sm:px-4",
					interactiveRow && "cursor-pointer",
					c.available
						? selected
							? c.destructive
								? "hover:bg-danger-soft/65"
								: "hover:bg-accent-soft/75"
							: "hover:bg-hover/55"
						: "hover:bg-surface-2/75",
				)}
			>
				<Checkbox
					label={text(settings.language, "selectItem", { name })}
					checked={selected}
					disabled={!c.available}
					tone={c.destructive ? "danger" : "accent"}
					onChange={onToggle}
				/>

				<span
					className={cn(
						"inline-grid place-items-center transition-transform duration-150 ease-out",
						c.available && "group-hover/row:scale-105",
						selected && "scale-105",
					)}
				>
					<BrandIcon name={c.id} size={16} />
				</span>

				<div className="min-w-0">
					<div className="flex min-w-0 flex-wrap items-center gap-1.5 text-[13px] font-medium">
						<span className="min-w-0 truncate">
							{name}
							{showEco && (
								<span className="font-normal text-subtle">
									{" "}
									· {ecoLabel(settings.language, c.eco)}
								</span>
							)}
						</span>
						<span className="shrink-0">
							<InfoTip text={<CacheHelp c={c} />} />
						</span>
						{c.destructive && <Badge tone="danger">{t("permanent")}</Badge>}
						{status?.phase === "running" && (
							<span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-medium text-accent">
								<FolgaGlyphLoader size={11} />
								{t("cleaning")}
							</span>
						)}
						{status?.phase === "done" && status.freed != null && (
							<span className="inline-flex items-center gap-1 rounded-full bg-ok-soft px-2 py-0.5 text-[11px] font-medium text-ok">
								<StrokeCheckIcon size={11} />
								{bytes(status.freed)}
							</span>
						)}
					</div>
				</div>

				<div className="hidden sm:block">
					<Bar
						value={max ? c.bytes / max : 0}
						tone={c.destructive ? "danger" : "accent"}
						thin
					/>
				</div>

				<span
					className={cn(
						"mono text-right text-[12.5px] transition-colors duration-150",
						selected &&
							(c.destructive
								? "font-semibold text-danger"
								: "font-semibold text-accent"),
					)}
				>
					{!c.available && c.bytes === 0
						? c.warning
							? t("unavailable")
							: t("empty")
						: bytes(c.bytes)}
				</span>

				{onExpand ? (
					<button
						type="button"
						aria-label={text(settings.language, "itemDetails", {
							name,
						})}
						aria-expanded={expanded}
						onClick={(e) => {
							e.stopPropagation();
							onExpand();
						}}
						className="grid h-6 w-6 place-items-center rounded-md text-subtle transition-colors hover:bg-hover hover:text-text active:scale-95"
					>
						<motion.span
							aria-hidden="true"
							className="grid place-items-center"
							initial={false}
							animate={{ rotate: expanded ? 180 : 0 }}
							transition={
								motionOn ? { duration: 0.2, ease: EASE_OUT } : { duration: 0 }
							}
						>
							<ChevronDown size={14} />
						</motion.span>
					</button>
				) : (
					<span />
				)}
			</div>

			<AnimatePresence initial={false}>
				{expanded && (
					<motion.div
						initial={motionOn ? { height: 0, opacity: 0 } : false}
						animate={{ height: "auto", opacity: 1 }}
						exit={
							motionOn
								? { height: 0, opacity: 0, transition: { duration: 0.16 } }
								: { opacity: 0, transition: { duration: 0 } }
						}
						transition={
							motionOn ? { duration: 0.22, ease: EASE_OUT } : { duration: 0 }
						}
						className="overflow-hidden"
					>
						<motion.dl
							initial={motionOn ? { y: -4 } : false}
							animate={{ y: 0 }}
							transition={
								motionOn ? { duration: 0.2, ease: EASE_OUT } : { duration: 0 }
							}
							className="selectable mx-3.5 mb-3 grid grid-cols-[66px_minmax(0,1fr)] gap-x-3 gap-y-1.5 rounded-lg border border-border bg-surface-2 px-3.5 py-2.5 text-[12px] sm:mx-4 sm:ml-[54px]"
						>
							<dt className="text-subtle">{t("function")}</dt>
							<dd className="m-0">{about}</dd>

							<dt className="text-subtle">{t("command")}</dt>
							<dd className="mono m-0 break-all text-[11.5px]">{method}</dd>

							{c.paths.length > 0 && (
								<>
									<dt className="text-subtle">{t("location")}</dt>
									<dd className="mono m-0 break-all text-[11.5px] text-muted">
										{c.paths.join(" · ")}
									</dd>
								</>
							)}

							{c.files > 0 && (
								<>
									<dt className="text-subtle">{t("files")}</dt>
									<dd className="mono m-0">
										{c.files.toLocaleString(settings.language)}
									</dd>
								</>
							)}

							{warning && (
								<>
									<dt className="text-warn">{t("note")}</dt>
									<dd className="m-0 text-warn">{warning}</dd>
								</>
							)}
						</motion.dl>
					</motion.div>
				)}
			</AnimatePresence>
		</motion.li>
	);
}

export function CacheHelp({ c }: { c: CacheItem }) {
	const { settings } = useSettings();
	return (
		<span className="flex flex-col gap-1 text-left">
			<span className="font-semibold">
				{cacheName(settings.language, c.id, c.name)}
			</span>
			<span>{cacheAbout(settings.language, c.id, c.about)}</span>
			<span className="mono text-[11px] opacity-85">
				{cacheMethod(settings.language, c.method)}
			</span>
		</span>
	);
}
