import { useEffect, useId, useState } from "react";
import { motion } from "motion/react";
import { Trash2 } from "lucide-react";
import { BrandIcon } from "@/lib/brands";
import { bytes, took } from "@/lib/format";
import { cacheName } from "@/lib/i18n";
import { useStore } from "@/lib/store";
import { useSettings } from "@/lib/settings";
import { text, type TranslationKey, type TranslationValues } from "@/lib/i18n";
import {
	EASE_OUT,
	FolgaGlyphLoader,
	HalftoneScanMatrix,
	StrokeCheckIcon,
	useMotionEnabled,
} from "./FolgaMotion";
import { Button, Checkbox, Dialog, ProgressBar } from "./ui";

export function CleanDialog() {
	const {
		caches,
		selected,
		reviewGroup,
		closeReview,
		clean,
		cleaning,
		cleaningBusy,
	} = useStore();
	const { settings } = useSettings();
	const t = (key: TranslationKey, values?: TranslationValues) =>
		text(settings.language, key, values);
	const motionOn = useMotionEnabled();
	const confirmId = useId();
	const [recycleConfirmed, setRecycleConfirmed] = useState(false);
	const [startedAt, setStartedAt] = useState(() => Date.now());
	const [now, setNow] = useState(() => Date.now());

	const open = reviewGroup != null;
	const items = caches.filter(
		(c) => c.group === reviewGroup && selected.has(c.id) && c.available,
	);
	const total = items.reduce((n, c) => n + c.bytes, 0);
	const hasTrash = items.some((c) => c.destructive);

	useEffect(() => {
		if (open) {
			setRecycleConfirmed(false);
		}
	}, [open]);

	useEffect(() => {
		if (!cleaningBusy) return;
		const start = Date.now();
		setStartedAt(start);
		setNow(start);
		const timer = window.setInterval(() => setNow(Date.now()), 250);
		return () => window.clearInterval(timer);
	}, [cleaningBusy]);

	if (cleaningBusy && open) {
		const doneCount = items.filter((c) => {
			const phase = cleaning[c.id]?.phase;
			return phase === "done" || phase === "failed" || phase === "partial";
		}).length;
		const current = items.find((c) => cleaning[c.id]?.phase === "running");
		const overall = items.length ? doneCount / items.length : 0;

		return (
			<Dialog
				open={open}
				onClose={() => {}}
				title={t("cleaningProgress", {
					done: Math.min(doneCount + 1, items.length),
					total: items.length,
					elapsed: took(now - startedAt),
				})}
				actions={
					<Button variant="primary" loading disabled>
						{t("cleaning")}
					</Button>
				}
			>
				<div className="mb-3 flex flex-col gap-2">
					<ProgressBar value={overall} className="h-1.5" />
					<div className="mono flex items-center justify-between gap-2 text-[11.5px] text-subtle">
						<span className="inline-flex min-w-0 items-center gap-1.5 truncate">
							<FolgaGlyphLoader size={13} />
							<span className="truncate">
								{current
									? cacheName(settings.language, current.id, current.name)
									: t("finalizing")}
							</span>
						</span>
						<span className="inline-flex items-center gap-2">
							<HalftoneScanMatrix
								done={doneCount}
								total={items.length}
								active
							/>
							<span>{Math.round(overall * 100)}%</span>
						</span>
					</div>
				</div>
				<ul className="m-0 flex list-none flex-col gap-2 p-0">
					{items.map((c) => {
						const ev = cleaning[c.id];
						const running = ev?.phase === "running";
						return (
							<li key={c.id} className="flex flex-col gap-1">
								<div className="flex items-center gap-2.5 text-text">
									<BrandIcon name={c.id} size={14} />
									<span className="flex-1">
										{cacheName(settings.language, c.id, c.name)}
									</span>
									{ev?.phase === "done" ? (
										<span className="mono flex items-center gap-1 text-[11.5px] text-ok">
											<StrokeCheckIcon size={13} />
											{bytes(ev.freed ?? 0)}
										</span>
									) : ev?.phase === "failed" ? (
										<span className="text-[11.5px] text-danger">
											{t("failed")}
										</span>
									) : running ? (
										<span className="mono inline-flex items-center gap-1.5 text-[11.5px] text-accent">
											<FolgaGlyphLoader size={12} />
											{t("executing")}
										</span>
									) : (
										<span className="text-[11.5px] text-subtle">
											{t("queued")}
										</span>
									)}
								</div>
								{running && (
									<div className="ml-[22px]">
										<ProgressBar value={null} />
									</div>
								)}
							</li>
						);
					})}
				</ul>
			</Dialog>
		);
	}

	return (
		<Dialog
			open={open}
			onClose={closeReview}
			title={
				items.length === 1
					? t("clearTitleOne", { size: bytes(total) })
					: t("clearTitleMany", { count: items.length, size: bytes(total) })
			}
			actions={
				<>
					<Button onClick={closeReview} disabled={cleaningBusy}>
						{t("cancel")}
					</Button>
					<Button
						variant={hasTrash ? "danger" : "primary"}
						icon={<Trash2 size={14} />}
						loading={cleaningBusy}
						disabled={
							cleaningBusy ||
							items.length === 0 ||
							(hasTrash && !recycleConfirmed)
						}
						onClick={() =>
							void clean(
								items.map((c) => c.id),
								recycleConfirmed,
							)
						}
					>
						{t("clearConfirm")}
					</Button>
				</>
			}
		>
			<ul className="m-0 mb-3 flex list-none flex-col gap-2 rounded-xl border border-border bg-surface-2/70 p-3">
				{items.map((c, idx) => (
					<motion.li
						key={c.id}
						initial={motionOn ? { opacity: 0, y: 4 } : false}
						animate={{ opacity: 1, y: 0 }}
						transition={
							motionOn
								? {
										duration: 0.18,
										delay: Math.min(idx, 3) * 0.035,
										ease: EASE_OUT,
									}
								: { duration: 0 }
						}
						className="flex items-center gap-2.5 text-text"
					>
						<BrandIcon name={c.id} size={14} />
						<span className="min-w-0 flex-1 truncate font-medium">
							{cacheName(settings.language, c.id, c.name)}
						</span>
						<span className="mono hidden max-w-[180px] truncate text-[11px] text-subtle sm:inline">
							{c.method}
						</span>
						<span className="mono shrink-0 text-right text-[12px] font-medium">
							{bytes(c.bytes)}
						</span>
					</motion.li>
				))}
			</ul>

			{hasTrash && (
				<label
					htmlFor={confirmId}
					className="mb-2.5 flex cursor-pointer items-start gap-2.5 rounded-xl border border-danger/50 bg-danger-soft px-3.5 py-2.5 text-[12px] leading-[1.5] text-danger transition-colors duration-150 hover:border-danger/70"
				>
					<Checkbox
						id={confirmId}
						checked={recycleConfirmed}
						onChange={setRecycleConfirmed}
						tone="danger"
						stopPropagation={false}
						className="mt-0.5"
					/>
					<span>{t("recycleBinWarning")}</span>
				</label>
			)}

			<p className="m-0 text-[12px] text-subtle">{t("inUse")}</p>
		</Dialog>
	);
}
