import { useMemo } from "react";
import { motion } from "motion/react";
import { useStore } from "@/lib/store";
import { EASE_IN_OUT, EASE_OUT, useMotionEnabled } from "./FolgaMotion";

const W = 1440;
const H = 900;
const STEP = 8;

function buildHalftoneBuckets(): string[] {
	const buckets = ["", "", "", "", ""];

	for (let y = Math.floor(H * 0.16); y <= H; y += STEP) {
		const rowShift = ((y / STEP) & 1) === 1 ? STEP * 0.5 : 0;
		for (let x = 0; x <= W; x += STEP) {
			const nx = x / W;

			// Duas dunas onduladas estilo serigrafia fina: mais altas nas bordas, vale suave ao centro
			const leftHill = 0.24 * Math.exp(-(((nx - 0.1) / 0.24) ** 2));
			const rightSweep = 0.48 * Math.exp(-(((nx - 0.92) / 0.3) ** 2));
			const ripple = 0.03 * Math.sin(nx * Math.PI * 3.6);
			const crest1 = H * (0.76 - leftHill - rightSweep + ripple);

			const foreLeft = 0.16 * Math.exp(-(((nx - 0.18) / 0.22) ** 2));
			const foreRight = 0.2 * Math.exp(-(((nx - 0.84) / 0.25) ** 2));
			const crest2 = H * (0.9 - foreLeft - foreRight);

			let intensity = 0;

			if (y > crest1) {
				const depth = (y - crest1) / Math.max(80, H - crest1);
				const band = Math.sin(Math.min(1, depth * 1.15) * Math.PI);
				intensity = Math.max(intensity, band * 0.68);
			}

			if (y > crest2) {
				const depth2 = Math.min(1, (y - crest2) / 110);
				intensity = Math.max(intensity, depth2 * 0.95);
			}

			if (intensity < 0.09) continue;

			const r = Number((0.48 + intensity * 1.32).toFixed(2));
			const tier = Math.min(4, Math.floor(intensity * 5));
			const cx = Number((x + rowShift).toFixed(1));
			buckets[tier] +=
				`M${(cx - r).toFixed(2)},${y}a${r},${r} 0 1,0 ${(r * 2).toFixed(2)},0a${r},${r} 0 1,0 -${(r * 2).toFixed(2)},0`;
		}
	}

	return buckets;
}

const OPACITIES = [0.14, 0.26, 0.42, 0.62, 0.86];

export function HalftoneBackdrop() {
	const buckets = useMemo(buildHalftoneBuckets, []);
	const { scanningGroup, cleaningBusy } = useStore();
	const motionOn = useMotionEnabled();
	const busy = Boolean(scanningGroup) || cleaningBusy;
	const wave = busy && motionOn;

	return (
		<div
			aria-hidden="true"
			className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
		>
			<div
				className="absolute inset-0 opacity-65 dark:opacity-100"
				style={{
					background:
						"radial-gradient(58% 48% at 90% 72%, color-mix(in oklch, var(--accent) 22%, transparent), transparent 72%), radial-gradient(46% 38% at 12% 88%, color-mix(in oklch, var(--accent) 16%, transparent), transparent 70%)",
				}}
			/>
			<svg
				viewBox={`0 0 ${W} ${H}`}
				preserveAspectRatio="xMidYMax slice"
				className="absolute inset-0 h-full w-full text-accent opacity-50 dark:opacity-65"
			>
				{buckets.map((d, idx) =>
					d ? (
						<motion.path
							// biome-ignore lint/suspicious/noArrayIndexKey: camadas fixas de densidade da retícula
							key={idx}
							d={d}
							fill="currentColor"
							fillOpacity={OPACITIES[idx]}
							initial={false}
							animate={
								wave
									? {
											y: [0, -(2 + idx * 1.4), 0],
											opacity: [1, 1.18, 1],
										}
									: { y: 0, opacity: 1 }
							}
							transition={
								wave
									? {
											duration: 2.2 - idx * 0.14,
											ease: EASE_IN_OUT,
											repeat: Number.POSITIVE_INFINITY,
										}
									: { duration: motionOn ? 0.35 : 0, ease: EASE_OUT }
							}
						/>
					) : null,
				)}
			</svg>
		</div>
	);
}
