import { AnimatePresence, motion } from "motion/react";
import type { ScanCheckingPayload } from "@/lib/api";
import { BrandIcon } from "@/lib/brands";
import { bytes } from "@/lib/format";
import { cacheName, text } from "@/lib/i18n";
import { useSettings } from "@/lib/settings";
import {
	EASE_IN_OUT,
	EASE_OUT,
	FolgaGlyphLoader,
	HalftoneScanMatrix,
	useMotionEnabled,
} from "./FolgaMotion";
import { AnimatedNumber, Badge, ProgressBar, Skeleton } from "./ui";

export function ScanProgressStrip({
	done,
	total,
	target,
	foundBytes,
}: {
	done: number;
	total: number;
	target: ScanCheckingPayload | null;
	foundBytes: number;
}) {
	const motionOn = useMotionEnabled();
	const { settings } = useSettings();
	const safeTotal = Math.max(total, done, 1);
	const fraction = Math.min(1, Math.max(0.06, done / safeTotal));

	return (
		<motion.div
			initial={motionOn ? { opacity: 0, y: -6 } : false}
			animate={{ opacity: 1, y: 0 }}
			exit={
				motionOn
					? { opacity: 0, y: -4, transition: { duration: 0.12 } }
					: { opacity: 0, transition: { duration: 0 } }
			}
			transition={
				motionOn ? { duration: 0.18, ease: EASE_OUT } : { duration: 0 }
			}
			role="status"
			aria-live="polite"
			className="flex flex-col gap-2 rounded-xl border border-accent/35 bg-surface/95 px-3.5 py-2.5"
		>
			<div className="flex items-center justify-between gap-3 text-[12.5px]">
				<div className="flex min-w-0 items-center gap-2 font-medium text-text">
					<FolgaGlyphLoader size={16} />
					<AnimatePresence mode="wait" initial={false}>
						<motion.span
							key={target?.id ?? "init"}
							initial={motionOn ? { opacity: 0, y: 3 } : false}
							animate={{ opacity: 1, y: 0 }}
							exit={
								motionOn
									? { opacity: 0, y: -3, transition: { duration: 0.08 } }
									: undefined
							}
							transition={
								motionOn ? { duration: 0.12, ease: EASE_OUT } : { duration: 0 }
							}
							className="inline-flex min-w-0 items-center gap-1.5 truncate"
						>
							{target && <BrandIcon name={target.id} size={13} />}
							<span className="truncate">
								{target
									? cacheName(settings.language, target.id, target.name)
									: text(settings.language, "starting")}
							</span>
						</motion.span>
					</AnimatePresence>
				</div>

				<div className="mono flex shrink-0 items-center gap-2.5 text-[11.5px] text-muted">
					<HalftoneScanMatrix
						done={done}
						total={safeTotal}
						active
						className="hidden sm:block"
					/>
					{foundBytes > 0 && (
						<span className="font-semibold text-accent">
							<AnimatedNumber value={foundBytes} format={(n) => bytes(n)} />
						</span>
					)}
					<span>
						{done}/{safeTotal}
					</span>
				</div>
			</div>

			<ProgressBar value={fraction} className="h-1" />
		</motion.div>
	);
}

export function ScanningActiveRow({
	target,
	remainingCount,
}: {
	target: ScanCheckingPayload | null;
	remainingCount: number;
}) {
	const motionOn = useMotionEnabled();
	const { settings } = useSettings();
	const placeholders = Math.max(
		0,
		Math.min(2, remainingCount - (target ? 1 : 0)),
	);

	return (
		<>
			{target && (
				<motion.li
					key={`checking-${target.id}`}
					initial={motionOn ? { opacity: 0, y: 4 } : false}
					animate={{ opacity: 1, y: 0 }}
					transition={
						motionOn ? { duration: 0.16, ease: EASE_OUT } : { duration: 0 }
					}
					className="relative overflow-hidden border-t border-border first:border-t-0 bg-accent-soft/25"
				>
					{motionOn && (
						<motion.span
							aria-hidden="true"
							className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-accent/10 to-transparent will-change-transform"
							initial={{ x: "-100%" }}
							animate={{ x: "300%" }}
							transition={{
								duration: 1.4,
								ease: EASE_IN_OUT,
								repeat: Number.POSITIVE_INFINITY,
							}}
						/>
					)}
					<div className="relative grid min-h-[46px] grid-cols-[18px_20px_minmax(0,1fr)_82px_26px] items-center gap-2.5 px-3.5 py-1.5 sm:grid-cols-[18px_20px_minmax(0,1fr)_minmax(64px,120px)_88px_26px] sm:gap-3 sm:px-4">
						<FolgaGlyphLoader size={15} />
						<BrandIcon name={target.id} size={16} />
						<div className="flex min-w-0 items-center gap-2 text-[13px] font-medium">
							<span className="truncate">
								{cacheName(settings.language, target.id, target.name)}
							</span>
							<Badge tone="accent">
								{text(settings.language, "scanningBadge")}
							</Badge>
						</div>
						<div className="hidden sm:block">
							<ProgressBar value={null} />
						</div>
						<span className="mono text-right text-[12px] text-subtle">…</span>
						<span />
					</div>
				</motion.li>
			)}

			{Array.from({ length: placeholders }).map((_, idx) => (
				<li
					// biome-ignore lint/suspicious/noArrayIndexKey: skeletons transitórios
					key={`pending-${idx}`}
					className="border-t border-border first:border-t-0 px-3.5 py-2.5 opacity-60 sm:px-4"
				>
					<div className="grid min-h-[26px] grid-cols-[18px_20px_minmax(0,1fr)_82px_26px] items-center gap-2.5 sm:grid-cols-[18px_20px_minmax(0,1fr)_minmax(64px,120px)_88px_26px] sm:gap-3">
						<Skeleton className="h-3.5 w-3.5 rounded-[4px]" />
						<Skeleton className="h-4 w-4 rounded-full" />
						<Skeleton className={idx === 0 ? "h-3 w-28" : "h-3 w-20"} />
						<Skeleton className="hidden h-1.5 w-full rounded-full sm:block" />
						<Skeleton className="ml-auto h-3 w-12" />
						<span />
					</div>
				</li>
			))}
		</>
	);
}
