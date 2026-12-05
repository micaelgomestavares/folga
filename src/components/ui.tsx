import {
	useEffect,
	useId,
	useLayoutEffect,
	useRef,
	useState,
	type ButtonHTMLAttributes,
	type HTMLAttributes,
	type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, animate, motion, useMotionValue } from "motion/react";
import { CircleAlert, Info, Search, X } from "lucide-react";
import { cn } from "@/lib/format";
import { text } from "@/lib/i18n";
import { useSettings } from "@/lib/settings";
import { useStore } from "@/lib/store";
import {
	EASE_OUT,
	FolgaGlyphLoader,
	StrokeCheckIcon,
	useMotionEnabled,
} from "./FolgaMotion";

// ------------------------------------------------------------------ buttons

type BtnProps = Omit<
	ButtonHTMLAttributes<HTMLButtonElement>,
	"onAnimationStart" | "onDrag" | "onDragEnd" | "onDragStart"
> & {
	variant?: "primary" | "ghost" | "danger" | "quiet";
	size?: "sm" | "md";
	icon?: ReactNode;
	loading?: boolean;
};

export function Button({
	variant = "ghost",
	size = "md",
	icon,
	loading,
	children,
	className,
	disabled,
	...rest
}: BtnProps) {
	const motionOn = useMotionEnabled();
	const isDisabled = Boolean(disabled || loading);

	return (
		<motion.button
			type="button"
			disabled={isDisabled}
			aria-busy={loading || undefined}
			whileTap={motionOn && !isDisabled ? { scale: 0.965 } : undefined}
			transition={{ duration: 0.12, ease: EASE_OUT }}
			className={cn(
				"inline-flex select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-lg font-medium",
				"transition-[background-color,border-color,color,opacity] duration-150 ease-out",
				"disabled:pointer-events-none disabled:opacity-50",
				size === "md" ? "h-8 px-3 text-[13px]" : "h-[26px] px-2.5 text-[12px]",
				variant === "primary" &&
					"bg-accent font-semibold text-on-accent hover:brightness-110",
				variant === "ghost" &&
					"border border-border-strong bg-surface/90 text-text hover:border-subtle/70 hover:bg-hover/45",
				variant === "danger" &&
					"bg-danger font-semibold text-white hover:brightness-110 dark:text-[#1a0505]",
				variant === "quiet" && "text-muted hover:bg-hover hover:text-text",
				className,
			)}
			{...rest}
		>
			{loading ? (
				<FolgaGlyphLoader
					size={size === "md" ? 15 : 13}
					className="text-current"
				/>
			) : (
				icon
			)}
			{children}
		</motion.button>
	);
}

// ------------------------------------------------------------------ tooltip

export function Tooltip({
	text,
	children,
	side = "top",
	wide,
}: {
	text: ReactNode;
	children: ReactNode;
	side?: "top" | "bottom";
	wide?: boolean;
}) {
	const [open, setOpen] = useState(false);
	const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
	const ref = useRef<HTMLSpanElement>(null);
	const timer = useRef<number | undefined>(undefined);
	const id = useId();

	const place = () => {
		const r = ref.current?.getBoundingClientRect();
		if (r)
			setPos({
				x: r.left + r.width / 2,
				y: side === "top" ? r.top : r.bottom,
			});
	};
	const show = (delay: number) => {
		window.clearTimeout(timer.current);
		timer.current = window.setTimeout(() => {
			place();
			setOpen(true);
		}, delay);
	};
	const hide = () => {
		window.clearTimeout(timer.current);
		setOpen(false);
	};

	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		const onEnter = () => show(420);
		const onFocus = () => show(0);
		el.addEventListener("mouseenter", onEnter);
		el.addEventListener("mouseleave", hide);
		el.addEventListener("focusin", onFocus);
		el.addEventListener("focusout", hide);
		return () => {
			window.clearTimeout(timer.current);
			el.removeEventListener("mouseenter", onEnter);
			el.removeEventListener("mouseleave", hide);
			el.removeEventListener("focusin", onFocus);
			el.removeEventListener("focusout", hide);
		};
	});

	return (
		<span
			ref={ref}
			className="inline-flex"
			aria-describedby={open ? id : undefined}
		>
			{children}
			{createPortal(
				<AnimatePresence>
					{open && pos && (
						<TooltipBubble id={id} x={pos.x} y={pos.y} side={side} wide={wide}>
							{text}
						</TooltipBubble>
					)}
				</AnimatePresence>,
				document.body,
			)}
		</span>
	);
}

function TooltipBubble({
	id,
	x,
	y,
	side,
	wide,
	children,
}: {
	id: string;
	x: number;
	y: number;
	side: "top" | "bottom";
	wide?: boolean;
	children: ReactNode;
}) {
	const motionOn = useMotionEnabled();
	const ref = useRef<HTMLDivElement>(null);
	const [dx, setDx] = useState(0);
	useLayoutEffect(() => {
		const r = ref.current?.getBoundingClientRect();
		if (!r) return;
		const pad = 8;
		if (r.left < pad) setDx(pad - r.left);
		else if (r.right > window.innerWidth - pad)
			setDx(window.innerWidth - pad - r.right);
	}, []);
	return (
		<motion.div
			ref={ref}
			id={id}
			role="tooltip"
			initial={motionOn ? { opacity: 0, y: side === "top" ? 4 : -4 } : false}
			animate={{ opacity: 1, y: 0 }}
			exit={
				motionOn
					? { opacity: 0, transition: { duration: 0.08 } }
					: { opacity: 0, transition: { duration: 0 } }
			}
			transition={
				motionOn ? { duration: 0.14, ease: EASE_OUT } : { duration: 0 }
			}
			style={{
				position: "fixed",
				left: x + dx,
				top: y,
				translateX: "-50%",
				translateY: side === "top" ? "calc(-100% - 8px)" : "8px",
				zIndex: 60,
			}}
			className={cn(
				"pointer-events-none rounded-lg bg-[#101d43] px-2.5 py-1.5 text-[12px] leading-[1.5] text-[#f4f3ee] shadow-float dark:bg-[#eeeef4] dark:text-[#101d43]",
				wide ? "w-[290px]" : "max-w-[250px] whitespace-normal",
			)}
		>
			{children}
		</motion.div>
	);
}

export function InfoTip({ text: content }: { text: ReactNode }) {
	const { settings } = useSettings();
	return (
		<Tooltip text={content} wide>
			<button
				type="button"
				aria-label={text(settings.language, "details")}
				onClick={(e) => e.stopPropagation()}
				className="ml-0.5 inline-grid h-4 w-4 place-items-center rounded-full text-subtle transition-colors duration-150 hover:text-accent"
			>
				<Info size={13} />
			</button>
		</Tooltip>
	);
}

// ------------------------------------------------------------------ surfaces

export function Card({
	children,
	className,
	...rest
}: { children: ReactNode; className?: string } & HTMLAttributes<HTMLElement>) {
	return (
		<section
			className={cn("rounded-xl border border-border bg-surface/95", className)}
			{...rest}
		>
			{children}
		</section>
	);
}

export function PageHeader({
	title,
	lede,
	actions,
}: {
	title: ReactNode;
	lede?: ReactNode;
	actions?: ReactNode;
}) {
	return (
		<div className="flex flex-wrap items-center justify-between gap-3">
			<div className="min-w-0">
				<h1 className="m-0 text-[20px] font-semibold tracking-[-0.02em] text-balance">
					{title}
				</h1>
				{lede && (
					<p className="mt-0.5 text-[12.5px] text-muted text-pretty">{lede}</p>
				)}
			</div>
			{actions && (
				<div className="flex shrink-0 items-center gap-2">{actions}</div>
			)}
		</div>
	);
}

export function Skeleton({ className }: { className?: string }) {
	return <div className={cn("skeleton", className)} />;
}

export function Empty({
	icon,
	title,
	children,
}: {
	icon?: ReactNode;
	title: string;
	children?: ReactNode;
}) {
	return (
		<div className="flex flex-col items-center justify-center gap-2 px-6 py-11 text-center">
			{icon && <div className="text-subtle">{icon}</div>}
			<div className="text-[13.5px] font-medium text-balance">{title}</div>
			{children && (
				<div className="max-w-[340px] text-[12px] text-muted text-pretty">
					{children}
				</div>
			)}
		</div>
	);
}

// ------------------------------------------------------------------ data viz

export function Bar({
	value,
	className,
	tone = "accent",
	thin,
}: {
	value: number;
	className?: string;
	tone?: "accent" | "warn" | "danger" | "muted";
	thin?: boolean;
}) {
	const motionOn = useMotionEnabled();
	const clamped = Math.max(0, Math.min(1, value));
	const color = {
		accent: "var(--accent)",
		warn: "var(--warn)",
		danger: "var(--danger)",
		muted: "var(--subtle)",
	}[tone];
	return (
		<div
			className={cn(
				"overflow-hidden rounded-full bg-track",
				thin ? "h-1" : "h-1.5",
				className,
			)}
		>
			<motion.div
				className="h-full w-full rounded-full will-change-transform"
				style={{ background: color, transformOrigin: "left center" }}
				initial={motionOn ? { scaleX: 0 } : false}
				animate={{ scaleX: clamped }}
				transition={
					motionOn ? { duration: 0.45, ease: EASE_OUT } : { duration: 0 }
				}
			/>
		</div>
	);
}

export function AnimatedNumber({
	value,
	format,
}: {
	value: number;
	format: (n: number) => string;
}) {
	const motionOn = useMotionEnabled();
	const mv = useMotionValue(value);
	const [shown, setShown] = useState(value);
	useEffect(() => {
		if (!motionOn) {
			mv.set(value);
			setShown(value);
			return;
		}
		const c = animate(mv, value, {
			duration: 0.48,
			ease: EASE_OUT,
			onUpdate: setShown,
		});
		return () => c.stop();
	}, [value, motionOn, mv]);
	return <>{format(shown)}</>;
}

// ------------------------------------------------------------------ badges

export function Badge({
	tone = "muted",
	children,
	className,
}: {
	tone?: "ok" | "warn" | "muted" | "accent" | "danger";
	children: ReactNode;
	className?: string;
}) {
	const cls = {
		ok: "bg-ok-soft text-ok",
		warn: "bg-warn-soft text-warn",
		muted: "bg-track text-muted",
		accent: "bg-accent-soft text-accent",
		danger: "bg-danger-soft text-danger",
	}[tone];
	return (
		<span
			className={cn(
				"inline-flex h-5 items-center gap-1.5 whitespace-nowrap rounded-full px-2 text-[11px] font-medium",
				cls,
				className,
			)}
		>
			<span className="h-1.5 w-1.5 rounded-full bg-current" />
			{children}
		</span>
	);
}

// ------------------------------------------------------------------ search

export function SearchField({
	value,
	onChange,
	placeholder,
	label,
	className,
}: {
	value: string;
	onChange: (v: string) => void;
	placeholder: string;
	label: string;
	className?: string;
}) {
	const motionOn = useMotionEnabled();
	const { settings } = useSettings();
	const ref = useRef<HTMLInputElement>(null);
	return (
		<label
			className={cn(
				"group flex h-8 min-w-0 items-center gap-2 rounded-full border border-border-strong bg-surface/90 pl-3 pr-1.5 transition-[border-color,box-shadow,background-color] duration-150 hover:border-subtle/80 focus-within:border-accent focus-within:bg-surface focus-within:ring-2 focus-within:ring-accent/20",
				className,
			)}
		>
			<Search
				size={13}
				className="shrink-0 text-subtle transition-colors duration-150 group-focus-within:text-accent"
			/>
			<input
				ref={ref}
				type="text"
				value={value}
				onChange={(e) => onChange(e.target.value)}
				onKeyDown={(e) => {
					if (e.key === "Escape" && value) {
						e.stopPropagation();
						onChange("");
					}
				}}
				placeholder={placeholder}
				aria-label={label}
				spellCheck={false}
				className="h-full min-w-0 flex-1 border-0 bg-transparent text-[12.5px] text-text outline-none placeholder:text-subtle focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2"
			/>
			<AnimatePresence initial={false}>
				{value && (
					<motion.button
						key="clear"
						type="button"
						aria-label={text(settings.language, "clearSearch")}
						initial={motionOn ? { opacity: 0, scale: 0.8 } : false}
						animate={{ opacity: 1, scale: 1 }}
						exit={
							motionOn
								? { opacity: 0, scale: 0.8, transition: { duration: 0.1 } }
								: { opacity: 0, transition: { duration: 0 } }
						}
						transition={
							motionOn ? { duration: 0.14, ease: EASE_OUT } : { duration: 0 }
						}
						onClick={(e) => {
							e.preventDefault();
							onChange("");
							ref.current?.focus();
						}}
						className="grid h-5 w-5 shrink-0 place-items-center rounded-full text-subtle transition-colors duration-150 hover:bg-hover hover:text-text"
					>
						<X size={12} />
					</motion.button>
				)}
			</AnimatePresence>
		</label>
	);
}

// ------------------------------------------------------------------ progress

export function ProgressBar({
	value,
	className,
}: {
	value: number | null;
	className?: string;
}) {
	const motionOn = useMotionEnabled();
	const clamped = value == null ? 0 : Math.max(0, Math.min(1, value));
	return (
		<div
			role="progressbar"
			aria-valuemin={0}
			aria-valuemax={100}
			aria-valuenow={value == null ? undefined : Math.round(clamped * 100)}
			className={cn(
				"relative h-1 overflow-hidden rounded-full bg-track",
				className,
			)}
		>
			{value == null ? (
				<div className="indeterminate absolute inset-y-0 w-2/5 rounded-full bg-accent" />
			) : (
				<motion.div
					className="h-full w-full rounded-full bg-accent will-change-transform"
					style={{ transformOrigin: "left center" }}
					initial={false}
					animate={{ scaleX: clamped }}
					transition={
						motionOn ? { duration: 0.3, ease: EASE_OUT } : { duration: 0 }
					}
				/>
			)}
		</div>
	);
}

// ------------------------------------------------------------------ checkbox & switch

export function Checkbox({
	id,
	checked,
	indeterminate,
	disabled,
	onChange,
	label,
	tone = "accent",
	stopPropagation = true,
	className,
}: {
	id?: string;
	checked: boolean;
	indeterminate?: boolean;
	disabled?: boolean;
	onChange: (v: boolean) => void;
	label?: string;
	tone?: "accent" | "danger";
	stopPropagation?: boolean;
	className?: string;
}) {
	const motionOn = useMotionEnabled();
	const ref = useRef<HTMLInputElement>(null);
	useEffect(() => {
		if (ref.current) ref.current.indeterminate = !!indeterminate;
	}, [indeterminate]);

	const active = checked || Boolean(indeterminate);
	const fillCls =
		tone === "danger"
			? "border-danger bg-danger text-white dark:text-[#1a0505]"
			: "border-accent bg-accent text-on-accent";

	return (
		<span
			className={cn(
				"relative inline-grid h-4 w-4 shrink-0 place-items-center",
				disabled && "opacity-40",
				className,
			)}
		>
			<input
				id={id}
				ref={ref}
				type="checkbox"
				aria-label={label}
				checked={checked}
				disabled={disabled}
				onChange={(e) => onChange(e.target.checked)}
				onClick={stopPropagation ? (e) => e.stopPropagation() : undefined}
				className="peer absolute inset-0 z-10 m-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
			/>
			<motion.span
				aria-hidden="true"
				initial={false}
				animate={{ scale: active ? 1 : 0.96 }}
				transition={
					motionOn ? { duration: 0.16, ease: EASE_OUT } : { duration: 0 }
				}
				className={cn(
					"pointer-events-none grid h-[15px] w-[15px] place-items-center rounded-[4px] border transition-colors duration-150",
					"peer-focus-visible:ring-2 peer-focus-visible:ring-accent peer-focus-visible:ring-offset-1 peer-focus-visible:ring-offset-surface",
					active
						? fillCls
						: "border-border-strong bg-surface/95 peer-hover:border-subtle",
				)}
			>
				<AnimatePresence mode="wait" initial={false}>
					{indeterminate ? (
						<motion.span
							key="indet"
							initial={motionOn ? { scaleX: 0, opacity: 0 } : false}
							animate={{ scaleX: 1, opacity: 1 }}
							exit={
								motionOn
									? { scaleX: 0, opacity: 0, transition: { duration: 0.1 } }
									: { opacity: 0, transition: { duration: 0 } }
							}
							transition={
								motionOn ? { duration: 0.16, ease: EASE_OUT } : { duration: 0 }
							}
							className="h-[2px] w-[8px] rounded-full bg-current"
						/>
					) : checked ? (
						<motion.span
							key="check"
							initial={motionOn ? { scale: 0.85, opacity: 0 } : false}
							animate={{ scale: 1, opacity: 1 }}
							exit={
								motionOn
									? { scale: 0.85, opacity: 0, transition: { duration: 0.08 } }
									: { opacity: 0, transition: { duration: 0 } }
							}
							transition={
								motionOn ? { duration: 0.14, ease: EASE_OUT } : { duration: 0 }
							}
							className="grid place-items-center"
						>
							<StrokeCheckIcon size={11} strokeWidth={2.4} />
						</motion.span>
					) : null}
				</AnimatePresence>
			</motion.span>
		</span>
	);
}

export function Switch({
	checked,
	onChange,
	label,
}: {
	checked: boolean;
	onChange: (v: boolean) => void;
	label: string;
}) {
	const motionOn = useMotionEnabled();
	return (
		<button
			type="button"
			role="switch"
			aria-checked={checked}
			aria-label={label}
			onClick={() => onChange(!checked)}
			className={cn(
				"relative h-[20px] w-[34px] shrink-0 rounded-full transition-colors duration-150",
				checked ? "bg-accent" : "bg-border-strong",
			)}
		>
			<motion.span
				className="absolute left-[2px] top-[2px] h-4 w-4 rounded-full bg-white shadow will-change-transform"
				initial={false}
				animate={{ x: checked ? 14 : 0 }}
				transition={
					motionOn ? { duration: 0.18, ease: EASE_OUT } : { duration: 0 }
				}
			/>
		</button>
	);
}

// ------------------------------------------------------------------ dialog

export function Dialog({
	open,
	onClose,
	title,
	children,
	actions,
}: {
	open: boolean;
	onClose: () => void;
	title: ReactNode;
	children: ReactNode;
	actions: ReactNode;
}) {
	const motionOn = useMotionEnabled();
	const { settings } = useSettings();
	const titleId = useId();
	useEffect(() => {
		if (!open) return;
		const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
		window.addEventListener("keydown", k);
		return () => window.removeEventListener("keydown", k);
	}, [open, onClose]);

	return createPortal(
		<AnimatePresence>
			{open && (
				<motion.div
					className="fixed inset-0 z-50 grid place-items-center bg-[#0f1523]/60 p-4"
					initial={motionOn ? { opacity: 0 } : false}
					animate={{ opacity: 1 }}
					exit={
						motionOn
							? { opacity: 0 }
							: { opacity: 0, transition: { duration: 0 } }
					}
					transition={motionOn ? { duration: 0.16 } : { duration: 0 }}
					onMouseDown={(e) => e.target === e.currentTarget && onClose()}
				>
					<motion.div
						role="dialog"
						aria-modal="true"
						aria-labelledby={titleId}
						initial={motionOn ? { opacity: 0, scale: 0.97, y: 8 } : false}
						animate={{ opacity: 1, scale: 1, y: 0 }}
						exit={
							motionOn
								? { opacity: 0, scale: 0.98, transition: { duration: 0.1 } }
								: { opacity: 0, transition: { duration: 0 } }
						}
						transition={
							motionOn ? { duration: 0.22, ease: EASE_OUT } : { duration: 0 }
						}
						className="flex max-h-[85vh] w-[470px] max-w-full flex-col rounded-2xl border border-border bg-surface text-text shadow-float"
					>
						<div className="flex items-center justify-between gap-3 px-5 pt-4">
							<h2 id={titleId} className="m-0 text-[16px] font-semibold">
								{title}
							</h2>
							<button
								type="button"
								aria-label={text(settings.language, "closeDialog")}
								onClick={onClose}
								className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-subtle transition-colors hover:bg-hover hover:text-text"
							>
								<X size={15} />
							</button>
						</div>
						<div className="min-h-0 overflow-auto px-5 pb-2 pt-2.5 text-[13px] text-muted">
							{children}
						</div>
						<div className="flex justify-end gap-2 px-5 pb-4 pt-3">
							{actions}
						</div>
					</motion.div>
				</motion.div>
			)}
		</AnimatePresence>,
		document.body,
	);
}

// ------------------------------------------------------------------ inline alert & toasts

export function NoticeBanner() {
	const { notice, clearNotice } = useStore();
	const { settings } = useSettings();
	const motionOn = useMotionEnabled();
	return (
		<AnimatePresence initial={false}>
			{notice && (
				<motion.div
					role="alert"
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
					className="mb-3.5 flex items-center gap-2.5 rounded-xl border border-danger/40 bg-danger-soft px-3.5 py-2 text-[12.5px] text-danger"
				>
					<CircleAlert size={15} className="shrink-0" />
					<span className="min-w-0 flex-1">{notice}</span>
					<button
						type="button"
						aria-label={text(settings.language, "closeNotice")}
						onClick={clearNotice}
						className="grid h-6 w-6 shrink-0 place-items-center rounded-md text-danger/80 transition-colors hover:bg-danger/10 hover:text-danger"
					>
						<X size={14} />
					</button>
				</motion.div>
			)}
		</AnimatePresence>
	);
}

export function Toaster() {
	const { toasts, dismiss } = useStore();
	const { settings } = useSettings();
	const motionOn = useMotionEnabled();
	return (
		<div
			className="pointer-events-none fixed bottom-[38px] left-4 z-50 flex w-[320px] max-w-[calc(100vw-32px)] flex-col-reverse gap-2 md:left-[218px]"
			aria-live="polite"
		>
			<AnimatePresence initial={false}>
				{toasts.map((t) => (
					<motion.div
						key={t.id}
						layout="position"
						initial={motionOn ? { opacity: 0, y: 12, scale: 0.98 } : false}
						animate={{ opacity: 1, y: 0, scale: 1 }}
						exit={
							motionOn
								? { opacity: 0, x: -20, transition: { duration: 0.15 } }
								: { opacity: 0, transition: { duration: 0 } }
						}
						transition={
							motionOn ? { duration: 0.22, ease: EASE_OUT } : { duration: 0 }
						}
						className="pointer-events-auto flex items-start gap-2.5 rounded-xl border border-border bg-surface p-3 shadow-float"
						role="status"
					>
						<span
							className={cn(
								"mt-px",
								t.kind === "ok"
									? "text-ok"
									: t.kind === "error"
										? "text-danger"
										: "text-accent",
							)}
						>
							{t.kind === "ok" ? (
								<StrokeCheckIcon size={15} />
							) : t.kind === "error" ? (
								<CircleAlert size={15} />
							) : (
								<Info size={15} />
							)}
						</span>
						<div className="min-w-0 flex-1">
							<div className="text-[12.5px] font-medium">{t.title}</div>
							{t.detail && (
								<div className="selectable mt-0.5 break-words text-[11.5px] text-muted">
									{t.detail}
								</div>
							)}
						</div>
						<button
							type="button"
							aria-label={text(settings.language, "dismiss")}
							onClick={() => dismiss(t.id)}
							className="text-subtle transition-colors hover:text-text"
						>
							<X size={13} />
						</button>
					</motion.div>
				))}
			</AnimatePresence>
		</div>
	);
}
