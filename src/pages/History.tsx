import { motion } from "motion/react";
import { Clock3 } from "lucide-react";
import {
	CompletionSeal,
	EASE_OUT,
	useMotionEnabled,
} from "@/components/FolgaMotion";
import {
	AnimatedNumber,
	Badge,
	Bar,
	Card,
	Empty,
	PageHeader,
} from "@/components/ui";
import { BrandIcon } from "@/lib/brands";
import { bytes } from "@/lib/format";
import { useStore } from "@/lib/store";
import { useSettings } from "@/lib/settings";
import {
	resultNote,
	cacheName,
	text,
	type TranslationKey,
	type TranslationValues,
} from "@/lib/i18n";

export function HistoryPage() {
	const { results } = useStore();
	const { settings } = useSettings();
	const t = (key: TranslationKey, values?: TranslationValues) =>
		text(settings.language, key, values);
	const motionOn = useMotionEnabled();
	const totalFreed = results.reduce((sum, item) => sum + item.freed, 0);
	const maxFreed = Math.max(1, ...results.map((r) => r.freed));

	return (
		<div className="flex flex-col gap-3.5">
			<PageHeader
				title={t("recentClean")}
				lede={
					results.length > 0
						? t(results.length === 1 ? "historyItemsOne" : "historyItemsMany", {
								count: results.length,
							})
						: undefined
				}
			/>

			{results.length > 0 ? (
				<>
					<Card className="flex items-center gap-3.5 px-4 py-3.5">
						<CompletionSeal size={38} />
						<div>
							<div className="mono text-[24px] font-semibold leading-none tracking-[-0.02em] text-accent">
								<AnimatedNumber value={totalFreed} format={(n) => bytes(n)} />
							</div>
							<div className="mt-1 text-[12px] text-muted">
								{t("estimatedFreed")}
							</div>
						</div>
					</Card>

					<Card className="overflow-hidden">
						<ul className="m-0 list-none divide-y divide-border p-0">
							{results.map((item, idx) => (
								<motion.li
									key={item.id}
									initial={motionOn ? { opacity: 0, y: 6 } : false}
									animate={{ opacity: 1, y: 0 }}
									transition={
										motionOn
											? {
													duration: 0.22,
													delay: Math.min(idx, 3) * 0.045,
													ease: EASE_OUT,
												}
											: { duration: 0 }
									}
									className="grid grid-cols-[20px_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 sm:grid-cols-[20px_minmax(0,1fr)_120px_auto]"
								>
									<BrandIcon name={item.id} size={16} />
									<div className="min-w-0">
										<div className="text-[13px] font-medium">
											{cacheName(settings.language, item.id, item.name)}
										</div>
										<div className="mt-0.5 text-[12px] text-muted">
											{resultNote(settings.language, item.note)}
										</div>
									</div>
									<div className="hidden sm:block">
										<Bar
											value={maxFreed ? item.freed / maxFreed : 0}
											tone={
												item.phase === "done"
													? "accent"
													: item.phase === "partial"
														? "warn"
														: "danger"
											}
											thin
										/>
									</div>
									<Badge
										tone={
											item.phase === "done"
												? "ok"
												: item.phase === "partial"
													? "warn"
													: "danger"
										}
									>
										{item.phase === "done"
											? bytes(item.freed)
											: item.phase === "partial"
												? t("partial")
												: t("statusFailed")}
									</Badge>
								</motion.li>
							))}
						</ul>
					</Card>
				</>
			) : (
				<Card>
					<Empty icon={<Clock3 size={24} />} title={t("noCleanSession")} />
				</Card>
			)}
		</div>
	);
}
