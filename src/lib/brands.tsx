// Marcas de ecossistemas via simple-icons (CC0).
import { FolderClock, Monitor, Trash2 } from "lucide-react";
import {
	siBun,
	siComposer,
	siDotnet,
	siNodedotjs,
	siNpm,
	siNuget,
	siPhp,
	siPnpm,
	siPython,
	siRust,
	siUv,
	siYarn,
} from "simple-icons";
import { cn } from "./format";

type SimpleIcon = { path: string; hex: string; title: string };

const MAP: Record<string, SimpleIcon> = {
	node: siNodedotjs,
	"node.js": siNodedotjs,
	npm: siNpm,
	pnpm: siPnpm,
	yarn: siYarn,
	bun: siBun,
	python: siPython,
	pip: siPython,
	uv: siUv,
	rust: siRust,
	cargo: siRust,
	".net": siDotnet,
	dotnet: siDotnet,
	nuget: siNuget,
	php: siPhp,
	composer: siComposer,
};

export function brandFor(key: string): SimpleIcon | null {
	const k = key.toLowerCase();
	if (MAP[k]) return MAP[k];
	for (const [name, icon] of Object.entries(MAP)) {
		if (name.length > 2 && k.startsWith(name)) return icon;
	}
	return null;
}

/** Marcas escuras (Rust, Bun) usam currentColor para permanecerem visíveis no tema escuro. */
function tooDark(hex: string) {
	const n = Number.parseInt(hex, 16);
	const r = (n >> 16) & 255;
	const g = (n >> 8) & 255;
	const b = n & 255;
	return 0.2126 * r + 0.7152 * g + 0.0722 * b < 60;
}

export function BrandIcon({
	name,
	size = 16,
	className,
	mono,
}: {
	name: string;
	size?: number;
	className?: string;
	mono?: boolean;
}) {
	const lower = name.toLowerCase();
	if (lower === "recycle-bin" || lower === "lixeira") {
		return (
			<Trash2
				size={size}
				aria-hidden
				className={cn(
					"shrink-0",
					mono ? "text-current" : "text-danger",
					className,
				)}
			/>
		);
	}
	if (lower === "temp" || lower === "usuário") {
		return (
			<FolderClock
				size={size}
				aria-hidden
				className={cn(
					"shrink-0",
					mono ? "text-current" : "text-accent",
					className,
				)}
			/>
		);
	}
	if (lower === "system-temp" || lower === "sistema" || lower === "windows") {
		return (
			<Monitor
				size={size}
				aria-hidden
				className={cn(
					"shrink-0",
					mono ? "text-current" : "text-accent",
					className,
				)}
			/>
		);
	}

	const icon = brandFor(name);
	if (!icon) {
		const letters = name
			.replace(/[^A-Za-z0-9.+]/g, " ")
			.trim()
			.split(/\s+/)
			.map((w) => w[0])
			.join("")
			.slice(0, 2);
		return (
			<span
				aria-hidden
				className={cn(
					"inline-grid shrink-0 place-items-center rounded-[5px] bg-track font-semibold text-muted",
					className,
				)}
				style={{ width: size, height: size, fontSize: size * 0.45 }}
			>
				{letters.toUpperCase() || "?"}
			</span>
		);
	}

	const color = mono || tooDark(icon.hex) ? "currentColor" : `#${icon.hex}`;
	return (
		<svg
			viewBox="0 0 24 24"
			width={size}
			height={size}
			aria-hidden
			className={cn("shrink-0", className)}
			fill={color}
		>
			<path d={icon.path} />
		</svg>
	);
}
