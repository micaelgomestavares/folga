import { FolgaMark } from "./TitleBar";
import { Badge, Card } from "./ui";
import { useSettings } from "@/lib/settings";
import { text } from "@/lib/i18n";

export function AboutCard() {
	const { settings } = useSettings();
	return (
		<Card className="p-4">
			<div className="flex flex-col gap-3">
				<div className="flex items-center gap-3">
					<FolgaMark size={40} />
					<div className="min-w-0">
						<div className="flex items-center gap-2 text-[15px] font-semibold leading-none text-text">
							Folga
							{/* slop-lint-disable-next-line version-footer: In-app About card uses the version to identify installed builds. */}
							<Badge tone="accent">v0.1.0</Badge>
						</div>
						<div className="mono mt-1.5 text-[11px] text-subtle">
							Windows · Rust + Tauri 2 · MIT
						</div>
					</div>
				</div>

				<p className="m-0 text-[12.5px] leading-[1.55] text-muted">
					{text(settings.language, "aboutText")}{" "}
					{text(settings.language, "localExecution")}
				</p>
			</div>
		</Card>
	);
}
