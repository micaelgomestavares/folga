import {
	createContext,
	useCallback,
	useContext,
	useRef,
	useState,
	type ReactNode,
} from "react";
import {
	api,
	enrichCacheItem,
	listenEvent,
	type CacheGroup,
	type CacheItem,
	type CleanProgressPayload,
	type CleanResult,
	type RawCacheItem,
	type ScanCheckingPayload,
} from "./api";
import { bytes } from "./format";
import {
	cacheName,
	text,
	type TranslationKey,
	type TranslationValues,
} from "./i18n";
import { useSettings } from "./settings";

export type Page = "packages" | "windows" | "history" | "settings";

export type Activity = {
	kind: "idle" | "busy" | "ok" | "error";
	key: TranslationKey;
	values?: TranslationValues;
};

export type Toast = {
	id: number;
	kind: "ok" | "error" | "info";
	title: string;
	detail?: string;
	action?: { label: string; run: () => void };
};

type StoreContextValue = {
	page: Page;
	setPage: (p: Page) => void;
	caches: CacheItem[];
	scanningGroup: CacheGroup | null;
	scanTotal: number;
	scanningTarget: ScanCheckingPayload | null;
	cleaningBusy: boolean;
	scannedAt: Record<CacheGroup, number | null>;
	scan: (group: CacheGroup) => Promise<void>;
	selected: Set<string>;
	toggleSelect: (id: string, on?: boolean) => void;
	setSelectedIds: (ids: Iterable<string>) => void;
	reviewGroup: CacheGroup | null;
	openReview: (group: CacheGroup) => void;
	closeReview: () => void;
	cleaning: Record<string, CleanProgressPayload>;
	results: CleanResult[];
	clean: (ids: string[], recycleConfirmed: boolean) => Promise<CleanResult[]>;
	notice: string;
	clearNotice: () => void;
	activity: Activity;
	toasts: Toast[];
	toast: (t: Omit<Toast, "id">) => void;
	dismiss: (id: number) => void;
};

const StoreCtx = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
	const { settings } = useSettings();
	const [page, setPage] = useState<Page>("packages");
	const [caches, setCaches] = useState<CacheItem[]>([]);
	const [scanningGroup, setScanningGroup] = useState<CacheGroup | null>(null);
	const [scanTotal, setScanTotal] = useState(9);
	const [scanningTarget, setScanningTarget] =
		useState<ScanCheckingPayload | null>(null);
	const [cleaningBusy, setCleaningBusy] = useState(false);
	const [scannedAt, setScannedAt] = useState<Record<CacheGroup, number | null>>(
		{
			packages: null,
			windows: null,
		},
	);
	const [selected, setSelected] = useState<Set<string>>(new Set());
	const [reviewGroup, setReviewGroup] = useState<CacheGroup | null>(null);
	const [cleaning, setCleaning] = useState<
		Record<string, CleanProgressPayload>
	>({});
	const [results, setResults] = useState<CleanResult[]>([]);
	const [notice, setNotice] = useState("");
	const [activity, setActivity] = useState<Activity>({
		kind: "idle",
		key: "ready",
	});
	const [toasts, setToasts] = useState<Toast[]>([]);
	const toastId = useRef(0);

	const toast = useCallback((t: Omit<Toast, "id">) => {
		const id = ++toastId.current;
		setToasts((ts) => [...ts.slice(-3), { ...t, id }]);
		window.setTimeout(
			() => setToasts((ts) => ts.filter((x) => x.id !== id)),
			t.kind === "error" || t.action ? 8500 : 4500,
		);
	}, []);

	const dismiss = useCallback((id: number) => {
		setToasts((ts) => ts.filter((x) => x.id !== id));
	}, []);

	const clearNotice = useCallback(() => setNotice(""), []);

	const scan = useCallback(
		async (group: CacheGroup) => {
			if (scanningGroup || cleaningBusy) return;
			if (!api.inTauri) {
				setNotice(text(settings.language, "previewNotice"));
				setActivity({ kind: "error", key: "previewOnly" });
				return;
			}
			const defaultTotal = group === "packages" ? 9 : 3;
			setNotice("");
			setScanningGroup(group);
			setScanTotal(defaultTotal);
			setScanningTarget(null);

			// Limpa somente os itens e seleções da seção analisada; a outra seção fica intacta.
			setCaches((prev) => {
				const removedIds = new Set(
					prev.filter((c) => c.group === group).map((c) => c.id),
				);
				if (removedIds.size > 0) {
					setSelected((sel) => {
						const next = new Set(sel);
						for (const id of removedIds) next.delete(id);
						return next;
					});
				}
				return prev.filter((c) => c.group !== group);
			});

			setActivity({
				kind: "busy",
				key: group === "packages" ? "scanPackages" : "scanWindows",
			});

			const [offStart, offChecking, offScanned] = await Promise.all([
				listenEvent<number>("scan-start", (total) => {
					if (total > 0) setScanTotal(total);
				}),
				listenEvent<ScanCheckingPayload>("scan-checking", (target) => {
					if (target.group !== group) return;
					setScanningTarget(target);
					if (target.total > 0) setScanTotal(target.total);
					setActivity({
						kind: "busy",
						key: "checkingItem",
						values: {
							name: cacheName(settings.language, target.id, target.name),
							index: target.index,
							total: target.total,
						},
					});
				}),
				listenEvent<RawCacheItem>("cache-scanned", (raw) => {
					if (raw.group !== group) return;
					const item = enrichCacheItem(raw);
					setCaches((prev) => {
						const idx = prev.findIndex((c) => c.id === item.id);
						if (idx >= 0) {
							const next = [...prev];
							next[idx] = item;
							return next;
						}
						return [...prev, item];
					});
				}),
			]);

			try {
				const items = await api.scanCaches(group);
				const scoped = items.filter((c) => c.group === group);
				setCaches((prev) => [
					...prev.filter((c) => c.group !== group),
					...scoped,
				]);
				setScannedAt((prev) => ({ ...prev, [group]: Date.now() }));
				const total = scoped.reduce((n, c) => n + c.bytes, 0);
				setActivity({
					kind: "ok",
					key: group === "packages" ? "scanPackagesDone" : "scanWindowsDone",
					values: { size: bytes(total) },
				});
			} catch (e) {
				const msg = String(e);
				setNotice(msg);
				setActivity({ kind: "error", key: "scanFailed" });
				toast({
					kind: "error",
					title: text(settings.language, "scanFailed"),
					detail: msg,
				});
			} finally {
				offStart();
				offChecking();
				offScanned();
				setScanningTarget(null);
				setScanningGroup(null);
			}
		},
		[scanningGroup, cleaningBusy, settings.language, toast],
	);

	const clean = useCallback(
		async (ids: string[], recycleConfirmed: boolean) => {
			const cleanedSet = new Set(ids);
			setCleaning({});
			setNotice("");
			setCleaningBusy(true);
			setActivity({
				kind: "busy",
				key: ids.length === 1 ? "cleaningOne" : "cleaningMany",
				values: { count: ids.length },
			});

			const stopProgress = await listenEvent<CleanProgressPayload>(
				"clean-progress",
				(payload) => {
					setCleaning((prev) => ({ ...prev, [payload.id]: payload }));
					if (payload.phase === "running") {
						setActivity({
							kind: "busy",
							key: "cleaningTarget",
							values: {
								name: cacheName(settings.language, payload.id, payload.name),
							},
						});
					}
				},
			);

			try {
				const data = await api.cleanCaches(ids, recycleConfirmed);
				setResults(data);
				setCaches((prev) => prev.filter((c) => !cleanedSet.has(c.id)));
				setSelected((prev) => {
					const next = new Set(prev);
					for (const id of cleanedSet) next.delete(id);
					return next;
				});
				setReviewGroup(null);
				setPage("history");

				const freed = data.reduce((n, r) => n + r.freed, 0);
				const skipped = data.reduce((n, r) => n + r.skipped, 0);
				setActivity({
					kind: "ok",
					key: "cleanDone",
					values: { size: bytes(freed) },
				});
				toast({
					kind: "ok",
					title: text(settings.language, "cleanDone", {
						size: bytes(freed),
					}),
					detail: skipped
						? text(settings.language, "cleanSkipped", { count: skipped })
						: undefined,
				});
				return data;
			} catch (e) {
				const msg = String(e);
				setNotice(msg);
				setReviewGroup(null);
				setActivity({ kind: "error", key: "notCompleted" });
				toast({
					kind: "error",
					title: text(settings.language, "cleanFailed"),
					detail: msg,
				});
				return [] as CleanResult[];
			} finally {
				stopProgress();
				setCleaningBusy(false);
			}
		},
		[settings.language, toast],
	);

	const toggleSelect = useCallback((id: string, on?: boolean) => {
		setSelected((prev) => {
			const next = new Set(prev);
			const shouldSelect = on ?? !next.has(id);
			if (shouldSelect) next.add(id);
			else next.delete(id);
			return next;
		});
	}, []);

	const setSelectedIds = useCallback((ids: Iterable<string>) => {
		setSelected(new Set(ids));
	}, []);

	const openReview = useCallback((group: CacheGroup) => {
		setReviewGroup(group);
	}, []);

	const closeReview = useCallback(() => {
		if (!cleaningBusy) setReviewGroup(null);
	}, [cleaningBusy]);

	return (
		<StoreCtx.Provider
			value={{
				page,
				setPage,
				caches,
				scanningGroup,
				scanTotal,
				scanningTarget,
				cleaningBusy,
				scannedAt,
				scan,
				selected,
				toggleSelect,
				setSelectedIds,
				reviewGroup,
				openReview,
				closeReview,
				cleaning,
				results,
				clean,
				notice,
				clearNotice,
				activity,
				toasts,
				toast,
				dismiss,
			}}
		>
			{children}
		</StoreCtx.Provider>
	);
}

export function useStore() {
	const ctx = useContext(StoreCtx);
	if (!ctx) throw new Error("useStore fora do StoreProvider");
	return ctx;
}
