import { invoke, isTauri } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";

export type CacheGroup = "packages" | "windows";

export interface RawCacheItem {
	id: string;
	name: string;
	group: CacheGroup;
	about: string;
	paths: string[];
	bytes: number;
	files: number;
	available: boolean;
	warning: string | null;
	method: string;
	destructive: boolean;
}

export type RiskLevel = "safe" | "slow" | "data";

export interface CacheItem extends RawCacheItem {
	eco: string;
	risk: RiskLevel;
}

export interface CleanResult {
	id: string;
	name: string;
	phase: "done" | "failed" | "partial";
	freed: number;
	skipped: number;
	note: string;
}

export interface CleanProgressPayload {
	id: string;
	name: string;
	phase: "running" | "done" | "failed" | "partial";
	freed?: number;
	skipped?: number;
	note?: string;
}

export interface ScanCheckingPayload {
	index: number;
	total: number;
	id: string;
	name: string;
	group: CacheGroup;
}

const ECO_MAP: Record<string, { eco: string; risk: RiskLevel }> = {
	npm: { eco: "Node", risk: "safe" },
	pnpm: { eco: "Node", risk: "safe" },
	yarn: { eco: "Node", risk: "safe" },
	bun: { eco: "Bun", risk: "safe" },
	pip: { eco: "Python", risk: "safe" },
	uv: { eco: "Python", risk: "safe" },
	cargo: { eco: "Rust", risk: "slow" },
	nuget: { eco: ".NET", risk: "safe" },
	composer: { eco: "PHP", risk: "safe" },
	temp: { eco: "Usuário", risk: "safe" },
	"system-temp": { eco: "Sistema", risk: "safe" },
	"recycle-bin": { eco: "Lixeira", risk: "data" },
};

export function enrichCacheItem(raw: RawCacheItem): CacheItem {
	const meta = ECO_MAP[raw.id] ?? {
		eco: raw.group === "windows" ? "Sistema" : "Pacotes",
		risk: raw.destructive ? "data" : "safe",
	};
	return {
		...raw,
		eco: meta.eco,
		risk: raw.destructive ? "data" : meta.risk,
	};
}

export const api = {
	get inTauri() {
		return isTauri();
	},
	async scanCaches(group: CacheGroup): Promise<CacheItem[]> {
		const items = await invoke<RawCacheItem[]>("scan_caches", { group });
		return items.map(enrichCacheItem);
	},
	async cleanCaches(
		ids: string[],
		recycleConfirmed: boolean,
	): Promise<CleanResult[]> {
		return invoke<CleanResult[]>("clean_caches", {
			ids,
			confirmed: true,
			recycleConfirmed,
		});
	},
};

export async function listenEvent<T>(
	event: string,
	handler: (payload: T) => void,
): Promise<() => void> {
	if (!api.inTauri) return () => {};
	try {
		return await listen<T>(event, (e) => handler(e.payload));
	} catch {
		return () => {};
	}
}
