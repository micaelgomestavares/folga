import { motion } from "motion/react";
import { text } from "@/lib/i18n";
import { useSettings } from "@/lib/settings";
import { useStore } from "@/lib/store";
import { EASE_OUT, useMotionEnabled } from "./FolgaMotion";

export function FolgaMark({ size = 20 }: { size?: number }) {
	return (
		<img
			src="/brand/folga-app-icon.svg"
			alt=""
			width={size}
			height={size}
			className="shrink-0"
		/>
	);
}

export function TitleBar() {
	const { setPage } = useStore();
	const { settings } = useSettings();
	const motionOn = useMotionEnabled();

	return (
		<header className="relative z-30 flex h-[42px] w-full shrink-0 select-none items-center border-b border-border bg-surface/92 px-3.5">
			<motion.button
				type="button"
				aria-label={text(settings.language, "home")}
				whileTap={motionOn ? { scale: 0.97 } : undefined}
				transition={{ duration: 0.12, ease: EASE_OUT }}
				onClick={() => setPage("packages")}
				className="flex items-center gap-2 rounded-md py-1 pr-1.5 text-left transition-opacity hover:opacity-85"
			>
				<img
					src="/brand/folga-logo-primary.svg"
					alt="Folga"
					className="h-[20px] w-auto dark:brightness-0 dark:invert"
				/>
			</motion.button>
		</header>
	);
}
