import { motion, useReducedMotion } from "motion/react";
import type { CacheGroup } from "@/lib/api";
import { cn } from "@/lib/format";
import { useSettings } from "@/lib/settings";

/** Curvas sem overshoot (pontos de controle restritos a 0..1). */
export const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];
export const EASE_IN_OUT: [number, number, number, number] = [0.65, 0, 0.35, 1];
export const EASE_PEN: [number, number, number, number] = [0.22, 1, 0.36, 1];

const FOLGA_STEM_PATH =
	"M24 96V36Q24 16 44 16H100Q108 16 108 24V32Q108 40 100 40H52Q48 40 48 44V48Q48 52 52 52H76Q84 52 84 60V68Q84 76 76 76H48V96Q48 104 40 104H32Q24 104 24 96Z";

export function useMotionEnabled(): boolean {
	const osReduce = useReducedMotion();
	const { settings } = useSettings();
	return !osReduce && !settings.reduceMotion;
}

/**
 * Monograma oficial do Folga com traço progressivo (svg-path-draw)
 * e deslocamento do bloco solto ("espaço para o que vem") durante leituras e limpezas.
 */
export function FolgaGlyphLoader({
	size = 16,
	active = true,
	className,
}: {
	size?: number;
	active?: boolean;
	className?: string;
}) {
	const motionOn = useMotionEnabled();
	const run = active && motionOn;

	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 132 120"
			fill="none"
			aria-hidden="true"
			className={cn("shrink-0 overflow-visible text-accent", className)}
		>
			<path
				d={FOLGA_STEM_PATH}
				fill="currentColor"
				fillOpacity={run ? 0.2 : 0.92}
			/>
			{run && (
				<motion.path
					d={FOLGA_STEM_PATH}
					stroke="currentColor"
					strokeWidth="7.5"
					strokeLinecap="round"
					strokeLinejoin="round"
					initial={{ pathLength: 0.24, pathOffset: 0 }}
					animate={{
						pathLength: [0.24, 0.78, 0.24],
						pathOffset: [0, 0.5, 1],
					}}
					transition={{
						duration: 1.5,
						ease: EASE_IN_OUT,
						repeat: Number.POSITIVE_INFINITY,
					}}
				/>
			)}
			<motion.rect
				x="90"
				y="52"
				width="24"
				height="24"
				rx="6"
				fill="currentColor"
				style={{ transformOrigin: "102px 64px" }}
				animate={
					run
						? {
								x: [0, 7, 0],
								scale: [0.92, 1.06, 0.92],
								opacity: [0.5, 1, 0.5],
							}
						: { x: 0, scale: 1, opacity: 0.72 }
				}
				transition={
					run
						? {
								duration: 1.5,
								ease: EASE_IN_OUT,
								repeat: Number.POSITIVE_INFINITY,
							}
						: { duration: 0.16, ease: EASE_OUT }
				}
			/>
		</svg>
	);
}

/**
 * Matriz halftone determinística para progresso por lotes (0 Math.random).
 * Cada coluna representa um alvo real medido no Rust.
 */
export function HalftoneScanMatrix({
	done,
	total,
	active = true,
	className,
}: {
	done: number;
	total: number;
	active?: boolean;
	className?: string;
}) {
	const motionOn = useMotionEnabled();
	const cols = Math.max(1, Math.min(12, total));
	const step = 8;
	const width = (cols - 1) * step + 6;
	const columns = Array.from({ length: cols }, (_, idx) => idx);

	return (
		<svg
			width={width}
			height={14}
			viewBox={`0 0 ${width} 14`}
			aria-hidden="true"
			className={cn("shrink-0 text-accent", className)}
		>
			{columns.map((col) => {
				const isDone = col < done;
				const isCurrent = active && col === done;
				const cx = 3 + col * step;

				return [0, 1].map((row) => {
					const cy = row === 0 ? 3.5 : 10.5;
					const shiftX = row === 1 ? 1.5 : 0;
					const phaseDelay = (col * 0.04 + row * 0.08) % 0.4;

					return (
						<motion.circle
							key={`slot-${col}-${row}`}
							cx={cx + shiftX}
							cy={cy}
							r={2}
							fill="currentColor"
							style={{ transformOrigin: `${cx + shiftX}px ${cy}px` }}
							initial={false}
							animate={
								isCurrent && motionOn
									? {
											scale: [0.7, 1.25, 0.7],
											opacity: [0.4, 1, 0.4],
										}
									: {
											scale: isDone ? 1 : isCurrent ? 1.05 : 0.65,
											opacity: isDone ? 0.95 : isCurrent ? 0.9 : 0.2,
										}
							}
							transition={
								isCurrent && motionOn
									? {
											duration: 0.95,
											delay: phaseDelay,
											ease: EASE_IN_OUT,
											repeat: Number.POSITIVE_INFINITY,
										}
									: {
											duration: motionOn ? 0.22 : 0,
											ease: EASE_OUT,
										}
							}
						/>
					);
				});
			})}
		</svg>
	);
}

/**
 * Traço de confirmação estilo caneta técnica (power2/pen ease, zero bounce).
 */
export function StrokeCheckIcon({
	size = 13,
	strokeWidth = 2.1,
	className,
}: {
	size?: number;
	strokeWidth?: number;
	className?: string;
}) {
	const motionOn = useMotionEnabled();

	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 16 16"
			fill="none"
			aria-hidden="true"
			className={cn("shrink-0", className)}
		>
			<motion.path
				d="M3.2 8.4L6.5 11.6L12.9 4.6"
				stroke="currentColor"
				strokeWidth={strokeWidth}
				strokeLinecap="round"
				strokeLinejoin="round"
				initial={motionOn ? { pathLength: 0, opacity: 0.4 } : false}
				animate={{ pathLength: 1, opacity: 1 }}
				transition={
					motionOn ? { duration: 0.22, ease: EASE_PEN } : { duration: 0 }
				}
			/>
		</svg>
	);
}

/**
 * Selo de conclusão da tela de Histórico: anel desenhado a partir de 12h (-90deg)
 * com check sobreposto a 65% do tempo do anel.
 */
export function CompletionSeal({ size = 38 }: { size?: number }) {
	const motionOn = useMotionEnabled();

	return (
		<span
			style={{ width: size, height: size }}
			className="relative grid shrink-0 place-items-center rounded-full bg-ok-soft text-ok"
		>
			<svg
				width={size}
				height={size}
				viewBox="0 0 38 38"
				fill="none"
				aria-hidden="true"
			>
				<motion.circle
					cx="19"
					cy="19"
					r="17"
					stroke="currentColor"
					strokeOpacity="0.32"
					strokeWidth="1.5"
					style={{ transformOrigin: "19px 19px", rotate: -90 }}
					initial={motionOn ? { pathLength: 0 } : false}
					animate={{ pathLength: 1 }}
					transition={
						motionOn ? { duration: 0.42, ease: EASE_PEN } : { duration: 0 }
					}
				/>
				<motion.path
					d="M12.5 19.4L17 23.8L25.8 14.6"
					stroke="currentColor"
					strokeWidth="2.3"
					strokeLinecap="round"
					strokeLinejoin="round"
					initial={motionOn ? { pathLength: 0, opacity: 0 } : false}
					animate={{ pathLength: 1, opacity: 1 }}
					transition={
						motionOn
							? { duration: 0.28, delay: 0.16, ease: EASE_PEN }
							: { duration: 0 }
					}
				/>
			</svg>
		</span>
	);
}

/**
 * Emblema interativo para o estado inicial antes da primeira análise.
 * Sincronizado com hover do card ou do botão principal (control-target-sync).
 */
export function FolgaStageEmblem({
	section,
	engaged = false,
}: {
	section: CacheGroup;
	engaged?: boolean;
}) {
	const motionOn = useMotionEnabled();
	const shift = engaged && motionOn;

	return (
		<svg
			width="48"
			height="48"
			viewBox="0 0 44 44"
			fill="none"
			aria-hidden="true"
			className="text-accent"
		>
			{/* Retícula serigráfica 4x4 sutil ao fundo */}
			{[8, 17, 26, 35].map((x, xi) =>
				[8, 17, 26, 35].map((y, yi) => (
					<circle
						key={`${x}-${y}`}
						cx={x}
						cy={y}
						r={(xi + yi) % 2 === 0 ? 1 : 0.75}
						fill="currentColor"
						fillOpacity="0.22"
					/>
				)),
			)}

			{section === "packages" ? (
				<g transform="translate(5 5) scale(0.26)">
					<path d={FOLGA_STEM_PATH} fill="currentColor" fillOpacity="0.9" />
					<motion.rect
						x="90"
						y="52"
						width="24"
						height="24"
						rx="6"
						fill="currentColor"
						initial={false}
						animate={{
							x: shift ? 8 : 0,
							y: shift ? -3 : 0,
							opacity: shift ? 1 : 0.62,
						}}
						transition={
							motionOn ? { duration: 0.24, ease: EASE_OUT } : { duration: 0 }
						}
					/>
				</g>
			) : (
				<g stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
					<motion.path
						d="M15 15.5H29"
						initial={false}
						animate={{
							y: shift ? -2.2 : 0,
							rotate: shift ? -6 : 0,
						}}
						style={{ transformOrigin: "15px 15.5px" }}
						transition={
							motionOn ? { duration: 0.22, ease: EASE_OUT } : { duration: 0 }
						}
					/>
					<path d="M19.5 13.5H24.5" strokeOpacity="0.7" />
					<rect
						x="16.5"
						y="17.5"
						width="11"
						height="12.5"
						rx="2"
						fill="currentColor"
						fillOpacity="0.14"
					/>
				</g>
			)}
		</svg>
	);
}
