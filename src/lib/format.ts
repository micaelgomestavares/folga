export function bytes(n: number | null | undefined, digits = 1): string {
	if (n == null || !Number.isFinite(n)) return "—";
	if (n === 0) return "0 B";
	const units = ["B", "KB", "MB", "GB", "TB"];
	let i = 0;
	let v = n;
	while (v >= 1024 && i < units.length - 1) {
		v /= 1024;
		i++;
	}
	const maxFraction = i === 0 ? 0 : v >= 100 ? 0 : digits;
	const locale =
		typeof document !== "undefined" && document.documentElement.lang === "en-US"
			? "en-US"
			: "pt-BR";
	return `${new Intl.NumberFormat(locale, {
		maximumFractionDigits: maxFraction,
	}).format(v)} ${units[i]}`;
}

export function pct(n: number, digits = 0): string {
	return `${n.toFixed(digits)}%`;
}

export function took(ms: number): string {
	if (ms < 60_000) return `${(ms / 1000).toFixed(ms < 10_000 ? 1 : 0)}s`;
	const m = Math.floor(ms / 60_000);
	const s = Math.round((ms % 60_000) / 1000);
	return `${m}m ${s.toString().padStart(2, "0")}s`;
}

export function cn(...xs: (string | false | null | undefined)[]): string {
	return xs.filter(Boolean).join(" ");
}
