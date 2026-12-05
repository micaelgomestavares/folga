import type { Language } from "./settings";

const DICTIONARY = {
	"pt-BR": {
		packages: "Pacotes",
		windows: "Windows",
		history: "Histórico",
		settings: "Configurações",
		theme: "Tema",
		language: "Idioma",
		light: "Claro",
		dark: "Escuro",
		system: "Sistema",
		packagesTitle: "Caches de pacotes",
		windowsTitle: "Windows e Lixeira",
		scanning: "Medindo",
		scanProgress: "Medindo {done} de {total}",
		analyze: "Analisar",
		analyzingProgress: "Analisando {done}/{total}",
		starting: "Iniciando…",
		about: "Sobre o Folga",
		settingsTitle: "Configurações",
		accent: "Cor de destaque",
		reduceMotion: "Reduzir animações",
		recentClean: "Última limpeza",
		noCleanSession: "Nenhuma limpeza nesta sessão",
		historyItemsOne: "{count} item processado nesta sessão",
		historyItemsMany: "{count} itens processados nesta sessão",
		estimatedFreed: "liberados (estimativa)",
		filter: "Filtrar...",
		all: "Tudo",
		item: "Item",
		size: "Tamanho",
		selected: "selecionado",
		selectedPlural: "selecionados",
		local: "local",
		locals: "locais",
		oneLocation: "1 local",
		manyLocations: "{count} locais",
		packagesDescription:
			"npm, pnpm, Yarn, Bun, Cargo, pip, uv, NuGet e Composer",
		windowsDescription: "Temporários antigos e Lixeira",
		selectVisible: "Selecionar itens seguros visíveis",
		emptyPackages: "Analise os pacotes instalados",
		emptyWindows: "Analise os temporários e a Lixeira",
		noItemsFound: "Nenhum item encontrado",
		readDoesNotDelete: "A leitura não remove nenhum arquivo.",
		adjustFilters: "Ajuste o filtro ou a busca.",
		reviewSelection: "Revisar seleção",
		selectItem: "Selecionar {name}",
		itemDetails: "Detalhes de {name}",
		permanent: "permanente",
		unavailable: "indisponível",
		empty: "vazio",
		details: "Detalhes",
		function: "Função",
		command: "Comando",
		location: "Local",
		files: "Arquivos",
		note: "Nota",
		scanningBadge: "medindo",
		clearConfirm: "Confirmar limpeza",
		recycleBinWarning:
			"Entendo que os arquivos da Lixeira serão excluídos permanentemente e não poderão ser restaurados.",
		cancel: "Cancelar",
		cleaning: "Limpando",
		clean: "Limpar",
		oneItem: "item",
		manyItems: "itens",
		cleaningProgress: "Limpando {done} de {total} · {elapsed}",
		finalizing: "Finalizando",
		failed: "falhou",
		executing: "executando",
		queued: "na fila",
		partial: "Parcial",
		statusFailed: "Falhou",
		clearTitleOne: "Limpar 1 item · {size}?",
		clearTitleMany: "Limpar {count} itens · {size}?",
		inUse: "Arquivos em uso ou sem permissão são mantidos.",
		aboutText:
			"Utilitário local para limpeza segura de caches e arquivos temporários.",
		localExecution: "Execução 100% local, sem telemetria.",
		sections: "Seções",
		home: "Folga, início",
		clearSearch: "Limpar busca",
		closeDialog: "Fechar diálogo",
		closeNotice: "Fechar aviso",
		dismiss: "Dispensar",
		themeLegend: "Tema",
		customAccent: "Cor personalizada",
		previewNotice:
			"A análise funciona no aplicativo Windows. Esta janela é apenas prévia.",
		previewOnly: "Apenas no aplicativo Windows",
		ready: "Pronto",
		scanPackages: "Analisando pacotes…",
		scanWindows: "Analisando Windows…",
		checkingItem: "Medindo {name} ({index}/{total})",
		scanPackagesDone: "{size} em pacotes",
		scanWindowsDone: "{size} em Windows",
		scanFailed: "Falha na análise",
		cleaningOne: "Limpando 1 item…",
		cleaningMany: "Limpando {count} itens…",
		cleaningTarget: "Limpando {name}…",
		cleanDone: "{size} liberados",
		cleanSkipped: "{count} itens em uso ou recentes foram mantidos.",
		cleanFailed: "Falha na limpeza",
		notCompleted: "Não concluído",
		categoryUser: "Usuário",
		categorySystem: "Sistema",
		categoryRecycleBin: "Lixeira",
		categoryPackages: "Pacotes",
		yarnVersionWarning: "Esta versão suporta somente Yarn Classic (1.x).",
		toolUnavailableWarning:
			"{tool} não está disponível no PATH. Nenhuma exclusão alternativa será feita.",
		nativeRecycleBinMethod: "API nativa da Lixeira do Windows",
		listedFoldersMethod: "Remoção de arquivos nas pastas listadas",
		noteCleaned: "Limpeza concluída.",
		noteRecycleBinEmptied:
			"Lixeira esvaziada. Espaço recuperado estimado pela diferença entre leituras.",
		noteRecycleBinMeasurementFailed:
			"Lixeira esvaziada; não foi possível medir o resultado: {error}",
		noteManagerCompleted:
			"Comando do gerenciador concluído. Espaço recuperado estimado pela diferença entre leituras.",
		noteItemsKept: "{count} itens sem acesso ou em uso foram mantidos.",
		noteRecentKept: "{count} itens recentes ou links foram mantidos.",
		noteToolUnavailable:
			"{tool} indisponível; nenhuma exclusão alternativa executada.",
		noteToolFailed:
			"{tool} falhou ou excedeu 10 minutos. A ferramenta pode ter removido parte do cache; analise novamente. Nenhuma exclusão alternativa foi feita.",
	},
	"en-US": {
		packages: "Packages",
		windows: "Windows",
		history: "History",
		settings: "Settings",
		theme: "Theme",
		language: "Language",
		light: "Light",
		dark: "Dark",
		system: "System",
		packagesTitle: "Package caches",
		windowsTitle: "Windows and Recycle Bin",
		scanning: "Checking",
		scanProgress: "Checking {done} of {total}",
		analyze: "Scan",
		analyzingProgress: "Scanning {done}/{total}",
		starting: "Starting…",
		about: "About Folga",
		settingsTitle: "Settings",
		accent: "Accent color",
		reduceMotion: "Reduce motion",
		recentClean: "Recent cleanup",
		noCleanSession: "No cleanup in this session",
		historyItemsOne: "{count} item processed in this session",
		historyItemsMany: "{count} items processed in this session",
		estimatedFreed: "freed (estimated)",
		filter: "Filter...",
		all: "All",
		item: "Item",
		size: "Size",
		selected: "selected",
		selectedPlural: "selected",
		local: "location",
		locals: "locations",
		oneLocation: "1 location",
		manyLocations: "{count} locations",
		packagesDescription:
			"npm, pnpm, Yarn, Bun, Cargo, pip, uv, NuGet, and Composer",
		windowsDescription: "Old temporary files and the Recycle Bin",
		selectVisible: "Select visible safe items",
		emptyPackages: "Scan installed package caches",
		emptyWindows: "Scan temporary files and the Recycle Bin",
		noItemsFound: "No items found",
		readDoesNotDelete: "Scanning does not delete any files.",
		adjustFilters: "Adjust the filter or search.",
		reviewSelection: "Review selection",
		selectItem: "Select {name}",
		itemDetails: "Details for {name}",
		permanent: "permanent",
		unavailable: "unavailable",
		empty: "empty",
		details: "Details",
		function: "Purpose",
		command: "Command",
		location: "Location",
		files: "Files",
		note: "Note",
		scanningBadge: "checking",
		clearConfirm: "Confirm cleanup",
		recycleBinWarning:
			"Files in the Recycle Bin will be permanently deleted and cannot be restored.",
		cancel: "Cancel",
		cleaning: "Cleaning",
		clean: "Clean",
		oneItem: "item",
		manyItems: "items",
		cleaningProgress: "Cleaning {done} of {total} · {elapsed}",
		finalizing: "Finishing",
		failed: "failed",
		executing: "running",
		queued: "queued",
		partial: "Partial",
		statusFailed: "Failed",
		clearTitleOne: "Clean 1 item · {size}?",
		clearTitleMany: "Clean {count} items · {size}?",
		inUse: "Files in use or without permission are kept.",
		aboutText: "Local utility for safely cleaning caches and temporary files.",
		localExecution: "Runs entirely locally, with no telemetry.",
		sections: "Sections",
		home: "Folga, home",
		clearSearch: "Clear search",
		closeDialog: "Close dialog",
		closeNotice: "Dismiss notice",
		dismiss: "Dismiss",
		themeLegend: "Theme",
		customAccent: "Custom color",
		previewNotice:
			"Scanning is available in the Windows app. This window is a preview.",
		previewOnly: "Windows app only",
		ready: "Ready",
		scanPackages: "Scanning package caches…",
		scanWindows: "Scanning Windows locations…",
		checkingItem: "Checking {name} ({index}/{total})",
		scanPackagesDone: "{size} in package caches",
		scanWindowsDone: "{size} in Windows locations",
		scanFailed: "Scan failed",
		cleaningOne: "Cleaning 1 item…",
		cleaningMany: "Cleaning {count} items…",
		cleaningTarget: "Cleaning {name}…",
		cleanDone: "{size} freed",
		cleanSkipped: "{count} in-use or recent items were kept.",
		cleanFailed: "Cleanup failed",
		notCompleted: "Not completed",
		categoryUser: "User",
		categorySystem: "System",
		categoryRecycleBin: "Recycle Bin",
		categoryPackages: "Packages",
		yarnVersionWarning: "Only Yarn Classic (1.x) is supported by this version.",
		toolUnavailableWarning:
			"{tool} is not available on PATH. No fallback deletion will be attempted.",
		nativeRecycleBinMethod: "Native Windows Recycle Bin API",
		listedFoldersMethod: "File removal from the listed folders",
		noteCleaned: "Cleanup completed.",
		noteRecycleBinEmptied:
			"Recycle Bin emptied. Recovered space is estimated from the difference between measurements.",
		noteRecycleBinMeasurementFailed:
			"Recycle Bin emptied; the result could not be measured: {error}",
		noteManagerCompleted:
			"Package manager command completed. Recovered space is estimated from the difference between measurements.",
		noteItemsKept: "{count} inaccessible or in-use items were kept.",
		noteRecentKept: "{count} recent items or links were kept.",
		noteToolUnavailable:
			"{tool} is unavailable. No fallback deletion was performed.",
		noteToolFailed:
			"{tool} failed or exceeded 10 minutes. It may have removed part of the cache; scan again. No fallback deletion was performed.",
	},
} as const;

export type TranslationKey = keyof (typeof DICTIONARY)["pt-BR"];
export type TranslationValues = Record<string, string | number>;

const CACHE_ABOUT: Record<Language, Record<string, string>> = {
	"pt-BR": {
		npm: "Pacotes baixados. A próxima instalação pode precisar de internet.",
		pnpm: "Remove somente pacotes sem uso do store. O total recuperável pode ser menor que o tamanho mostrado.",
		yarn: "Cache global do Yarn 1. Caches locais de projetos e Yarn 2+ ficam de fora.",
		bun: "Pacotes baixados pelo Bun. Dependências serão baixadas novamente quando necessário.",
		pip: "Wheels e downloads do Python. Seus ambientes virtuais são preservados.",
		uv: "Cache de pacotes Python. Ambientes existentes continuam disponíveis.",
		cargo:
			"Arquivos .crate baixados. Fontes, toolchains e pastas target são preservados.",
		nuget:
			"Respostas HTTP do NuGet. Os pacotes globais instalados são preservados.",
		composer:
			"Downloads e metadados de pacotes PHP. A pasta vendor dos projetos fica intacta.",
		temp: "Somente arquivos com mais de 24 horas. Arquivos em uso são ignorados.",
		"system-temp":
			"Somente arquivos com mais de 7 dias. Itens sem permissão são mantidos e informados no resultado.",
		"recycle-bin":
			"Arquivos excluídos dos discos fixos. Esvaziar é permanente e exige confirmação separada.",
	},
	"en-US": {
		npm: "Downloaded packages. The next install may need an internet connection.",
		pnpm: "Removes only unused packages from the store. The space recovered may be less than the size shown.",
		yarn: "Global Yarn 1 cache. Project-local caches and Yarn 2+ are excluded.",
		bun: "Packages downloaded by Bun. Dependencies will be downloaded again when needed.",
		pip: "Python wheels and downloads. Virtual environments are preserved.",
		uv: "Python package cache. Existing environments remain available.",
		cargo:
			"Downloaded .crate files. Sources, toolchains, and target folders are preserved.",
		nuget: "NuGet HTTP responses. Globally installed packages are preserved.",
		composer:
			"PHP package downloads and metadata. Project vendor folders are left untouched.",
		temp: "Files older than 24 hours only. Files in use are skipped.",
		"system-temp":
			"Files older than 7 days only. Items without permission are kept and reported.",
		"recycle-bin":
			"Files deleted from fixed drives. Emptying is permanent and requires separate confirmation.",
	},
};

const CACHE_NAMES: Record<Language, Record<string, string>> = {
	"pt-BR": {},
	"en-US": {
		temp: "User temporary files",
		"system-temp": "Windows temporary files",
		"recycle-bin": "Recycle Bin",
	},
};

export function text(
	language: Language,
	key: TranslationKey,
	values?: TranslationValues,
): string {
	const phrase = DICTIONARY[language][key];
	return values
		? phrase.replace(/\{(\w+)\}/g, (match, name: string) =>
				name in values ? String(values[name]) : match,
			)
		: phrase;
}

export function ecoLabel(language: Language, eco: string): string {
	const key = {
		Usuário: "categoryUser",
		Sistema: "categorySystem",
		Lixeira: "categoryRecycleBin",
		Pacotes: "categoryPackages",
	}[eco] as TranslationKey | undefined;
	return key ? text(language, key) : eco;
}

export function cacheAbout(
	language: Language,
	id: string,
	fallback: string,
): string {
	return CACHE_ABOUT[language][id] ?? fallback;
}

export function cacheName(
	language: Language,
	id: string,
	fallback: string,
): string {
	return CACHE_NAMES[language][id] ?? fallback;
}

export function cacheWarning(language: Language, warning: string): string {
	if (language === "pt-BR") return warning;
	if (warning === "Esta versão suporta somente Yarn Classic (1.x).") {
		return text(language, "yarnVersionWarning");
	}
	const unavailable = warning.match(
		/^(.+) não está disponível no PATH\. Nenhuma exclusão alternativa será feita\.$/,
	);
	return unavailable
		? text(language, "toolUnavailableWarning", { tool: unavailable[1] })
		: warning;
}

export function cacheMethod(language: Language, method: string): string {
	if (language === "en-US") {
		if (method === "API nativa da Lixeira do Windows") {
			return text(language, "nativeRecycleBinMethod");
		}
		if (method === "Remoção de arquivos nas pastas listadas") {
			return text(language, "listedFoldersMethod");
		}
	}
	return method;
}

export function resultNote(language: Language, note: string): string {
	if (language === "pt-BR") return note;
	if (note === "Limpeza concluída.") return text(language, "noteCleaned");
	if (
		note ===
		"Lixeira esvaziada. Espaço recuperado estimado pela diferença entre leituras."
	) {
		return text(language, "noteRecycleBinEmptied");
	}
	if (
		note ===
		"Comando do gerenciador concluído. Espaço recuperado estimado pela diferença entre leituras."
	) {
		return text(language, "noteManagerCompleted");
	}
	const measurementFailure = note.match(
		/^Lixeira esvaziada; não foi possível medir o resultado: (.+)$/,
	);
	if (measurementFailure) {
		return text(language, "noteRecycleBinMeasurementFailed", {
			error: measurementFailure[1],
		});
	}
	const inaccessible = note.match(
		/^(\d+) itens sem acesso ou em uso foram mantidos\.$/,
	);
	if (inaccessible) {
		return text(language, "noteItemsKept", { count: inaccessible[1] });
	}
	const recent = note.match(/^(\d+) itens recentes ou links foram mantidos\.$/);
	if (recent) return text(language, "noteRecentKept", { count: recent[1] });
	const toolUnavailable = note.match(
		/^(.+) indisponível; nenhuma exclusão alternativa executada\.$/,
	);
	if (toolUnavailable) {
		return text(language, "noteToolUnavailable", { tool: toolUnavailable[1] });
	}
	const toolFailed = note.match(
		/^(.+) falhou ou excedeu 10 minutos\. A ferramenta pode ter removido parte do cache; analise novamente\. Nenhuma exclusão alternativa foi feita\.$/,
	);
	if (toolFailed)
		return text(language, "noteToolFailed", { tool: toolFailed[1] });
	return note;
}
