"use client"

import { FileCode2, LayoutPanelLeft } from "lucide-react"
import { BrandLogo, type Brand } from "./brand-logos"
import { useCountUp, useInView, useTicker } from "@/lib/use-animation"

/* ------------------------------------------------------------------ */
/* Data: one bug-fixing agent's context window                          */
/* ------------------------------------------------------------------ */

type Kind = "system" | "tools" | "memory" | "file" | "chat" | "result" | "failed" | "summary"
type Fate = "kept" | "summarized" | "dropped"

type Block = { label: string; tokens: number; kind: Kind; fate: Fate; brand?: Brand; file?: boolean }

const kindStyle: Record<Kind, { box: string; text: string; name: string }> = {
	system: { box: "bg-[#f3f3f5] border-[#e4e4e8]", text: "text-[#55555c]", name: "System" },
	tools: { box: "bg-cyan-50 border-cyan-200/80", text: "text-cyan-800", name: "Tools" },
	memory: { box: "bg-violet-50 border-violet-200/80", text: "text-violet-800", name: "Memory" },
	file: { box: "bg-blue-50 border-blue-200/80", text: "text-blue-800", name: "File" },
	chat: { box: "bg-fuchsia-50 border-fuchsia-200/80", text: "text-fuchsia-800", name: "Chat" },
	result: { box: "bg-amber-50 border-amber-200/80", text: "text-amber-800", name: "Tool result" },
	failed: { box: "bg-red-50 border-red-200/80", text: "text-red-700", name: "Failed attempt" },
	summary: { box: "bg-accent/10 border-accent/40", text: "text-accent", name: "Summary" },
}

// columns of the context map, left to right
const columns: Block[][] = [
	[
		{ label: "System prompt", tokens: 6.2, kind: "system", fate: "kept" },
		{ label: "Tool definitions", tokens: 14.8, kind: "tools", fate: "kept" },
	],
	[
		{ label: "Project memory", tokens: 9.4, kind: "memory", fate: "kept" },
		{ label: "Issue #128", tokens: 8.2, kind: "file", fate: "kept", brand: "github" },
	],
	[
		{ label: "session.ts", tokens: 17.6, kind: "file", fate: "kept", file: true },
		{ label: "login.ts", tokens: 23.8, kind: "file", fate: "kept", file: true },
	],
	[
		{ label: "GPT review", tokens: 11.8, kind: "chat", fate: "kept", brand: "openai" },
		{ label: "Chat", tokens: 42.9, kind: "chat", fate: "summarized", brand: "claude" },
	],
	[
		{ label: "Test runs · 20×", tokens: 21.2, kind: "result", fate: "summarized", brand: "githubactions" },
		{ label: "Patched the wrong file", tokens: 15.6, kind: "failed", fate: "dropped" },
	],
	[{ label: "Search results", tokens: 22.4, kind: "result", fate: "summarized" }],
]
const summary: Block = { label: "Summary", tokens: 8.6, kind: "summary", fate: "kept" }

const LIMIT = 200
const all = columns.flat()
const sum = (bs: Block[]) => bs.reduce((n, b) => n + b.tokens, 0)
const BEFORE = sum(all) // ≈ 194k
const kept = all.filter((b) => b.fate === "kept")
const summarized = all.filter((b) => b.fate === "summarized")
const dropped = all.filter((b) => b.fate === "dropped")
const AFTER = sum(kept) + summary.tokens // ≈ 100k

const k = (n: number) => (n >= 100 ? `${Math.round(n)}k` : `${n.toFixed(1)}k`)

/* ------------------------------------------------------------------ */
/* Pieces                                                              */
/* ------------------------------------------------------------------ */

const fateLabel: Record<Fate, string> = { kept: "kept", summarized: "summarize", dropped: "drop" }

function Tile({ b, phase }: { b: Block; phase: number }) {
	const s = kindStyle[b.kind]
	const marked = phase >= 1
	const gone = phase >= 2 && b.fate !== "kept"
	const grow = gone ? 0 : b.tokens
	return (
		<div
			className={`min-h-0 overflow-hidden transition-all duration-700 ease-in-out ${gone ? "opacity-0" : "opacity-100"}`}
			style={{ flexGrow: grow, flexBasis: 0, padding: gone ? 0 : 3 }}
		>
			<div
				className={`h-full rounded-md border px-2.5 py-2 transition-colors duration-500 ${s.box} ${
					marked && b.fate === "summarized" ? "border-dashed !border-accent/70" : ""
				} ${marked && b.fate === "dropped" ? "opacity-60" : ""}`}
			>
				<div className={`flex min-w-0 items-center gap-1.5 text-[13px] font-medium ${s.text}`}>
					{b.brand && <BrandLogo brand={b.brand} className="h-3.5 w-3.5 shrink-0" />}
					{b.file && <FileCode2 aria-hidden className="h-3.5 w-3.5 shrink-0" />}
					<span className={`truncate ${marked && b.fate === "dropped" ? "line-through" : ""}`}>{b.label}</span>
				</div>
				<div className="mt-0.5 truncate text-[11px] text-foreground/45">
					{k(b.tokens)} ·{" "}
					<span
						key={marked ? "m" : "u"}
						className={`step-in ${
							!marked ? "" : b.fate === "kept" ? "text-foreground/60" : b.fate === "summarized" ? "text-accent" : "text-red-500"
						}`}
					>
						{marked ? fateLabel[b.fate] : s.name}
					</span>
				</div>
			</div>
		</div>
	)
}

function SummaryTile({ phase }: { phase: number }) {
	const shown = phase >= 2
	const s = kindStyle.summary
	return (
		<div
			className={`min-h-0 overflow-hidden transition-all duration-700 ease-in-out ${shown ? "opacity-100" : "opacity-0"}`}
			style={{ flexGrow: shown ? summary.tokens : 0, flexBasis: 0, padding: shown ? 3 : 0 }}
		>
			<div className={`h-full rounded-md border px-2.5 py-2 ${s.box}`}>
				<div className={`flex items-center gap-1.5 text-[13px] font-medium ${s.text}`}>
					<span className="h-2 w-2 shrink-0 rounded-full bg-accent" />
					<span className="truncate">Summary</span>
				</div>
				<div className="mt-0.5 truncate text-[11px] text-foreground/45">
					{k(summary.tokens)} · from {summarized.length}
				</div>
			</div>
		</div>
	)
}

/* ------------------------------------------------------------------ */
/* The context window                                                  */
/* ------------------------------------------------------------------ */

function ContextWindow({ active }: { active: boolean }) {
	// 0 full · 1 marked · 2 compacted · (hold)
	const phase = useTicker(2, 2200, active, 2)
	const after = phase >= 2
	const used = useCountUp(after ? AFTER : BEFORE, 1100)
	const pct = Math.round((used / LIMIT) * 100)

	const colGrow = (bs: Block[]) => sum(bs.filter((b) => !after || b.fate === "kept"))
	const free = LIMIT - (after ? AFTER : BEFORE)

	return (
		<div className="overflow-hidden rounded-2xl border border-black/[0.06] bg-white text-left shadow-[0_1px_2px_rgba(0,0,0,0.04),0_24px_60px_-20px_rgba(0,0,0,0.18)]">
			<div className="overflow-x-auto">
				<div className="min-w-[760px]">
					{/* header */}
					<div className="flex items-center gap-3 border-b border-line px-5 py-3">
						<LayoutPanelLeft aria-hidden className="h-4 w-4 text-accent" />
						<span className="text-sm font-medium">Context</span>
						<span className="flex items-center gap-1.5 rounded-lg border border-line px-2 py-1 text-xs text-foreground/80">
							<BrandLogo brand="claude" className="h-3.5 w-3.5" />
							Bug fixer
							<span className="rounded bg-black/[0.05] px-1.5 font-mono text-[10px] text-muted">200k</span>
						</span>

						<div className="ml-auto flex items-center gap-3">
							<div className="relative flex rounded-lg bg-black/[0.04] p-0.5 text-xs">
								<span
									className="absolute bottom-0.5 top-0.5 w-[calc(50%-2px)] rounded-md bg-white shadow-sm transition-transform duration-500"
									style={{ transform: after ? "translateX(100%)" : "translateX(0)" }}
								/>
								<span className={`relative w-14 py-1 text-center ${after ? "text-muted" : "text-foreground"}`}>Before</span>
								<span className={`relative w-14 py-1 text-center ${after ? "text-foreground" : "text-muted"}`}>After</span>
							</div>
							<span className="font-mono text-xs tabular-nums">
								{k(used)} <span className="text-muted">/ {LIMIT}k</span>
							</span>
							<span
								className={`w-11 rounded-md px-1.5 py-0.5 text-center font-mono text-[11px] tabular-nums transition-colors duration-500 ${
									pct >= 90 ? "bg-red-50 text-red-500" : "bg-black/[0.04] text-foreground/70"
								}`}
							>
								{pct}%
							</span>
						</div>
					</div>

					{/* map */}
					<div className="flex h-[320px] p-3">
						{columns.map((col, i) => {
							const g = colGrow(col) + (i === 3 && after ? summary.tokens : 0)
							return (
								<div
									key={i}
									className="flex min-w-0 flex-col transition-all duration-700 ease-in-out"
									style={{ flexGrow: g, flexBasis: 0 }}
								>
									{col.map((b) => (
										<Tile key={b.label} b={b} phase={phase} />
									))}
									{i === 3 && <SummaryTile phase={phase} />}
								</div>
							)
						})}
						{/* free space */}
						<div className="min-w-0 transition-all duration-700 ease-in-out" style={{ flexGrow: free, flexBasis: 0, padding: 3 }}>
							<div className="hatch h-full rounded-md border border-dashed border-line px-2.5 py-2">
								<div className="text-[13px] font-medium text-muted">Free</div>
								<div className="text-[11px] text-muted/70 tabular-nums">{k(LIMIT - used)}</div>
							</div>
						</div>
					</div>

					{/* footer */}
					<div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line px-5 py-3 text-xs text-muted">
						<span className="font-mono text-foreground tabular-nums">
							{k(BEFORE)} → {k(AFTER)}
						</span>
						<span className={`transition-colors duration-500 ${phase >= 1 ? "text-foreground/70" : ""}`}>
							{kept.length} kept · {k(sum(kept))}
						</span>
						<span className={`transition-colors duration-500 ${phase >= 1 ? "text-accent" : ""}`}>
							{summarized.length} summarized · {k(sum(summarized))} into {k(summary.tokens)}
						</span>
						<span className={`transition-colors duration-500 ${phase >= 1 ? "text-red-500" : ""}`}>
							{dropped.length} dropped · {k(sum(dropped))}
						</span>
						<span className="ml-auto flex items-center gap-1.5 text-foreground/70">
							<span className="h-1.5 w-1.5 rounded-full bg-accent" />
							Originals stay in Hronika checkpoints
						</span>
					</div>
				</div>
			</div>
		</div>
	)
}

/* ------------------------------------------------------------------ */
/* Section                                                             */
/* ------------------------------------------------------------------ */

export function ContextSection() {
	const [ref, inView] = useInView<HTMLDivElement>()
	return (
		<section id="context" className="relative border-t border-line bg-[#fafafa]">
			<div className="mx-auto w-full max-w-[1600px] px-6 py-24 sm:py-32 lg:px-10">
				<p className="text-center font-mono text-xs uppercase tracking-[0.2em] text-muted">[ context engineering ]</p>
				<h2 className="mx-auto mt-6 max-w-6xl text-center text-4xl font-medium tracking-tight sm:text-6xl">
					Compact the context. Keep every step<span className="text-accent">.</span>
				</h2>
				<p className="mx-auto mt-6 max-w-2xl text-center text-lg leading-relaxed text-muted">
					Your agent only needs what matters for the next step. Drop failed attempts and summarize long tool output.
					Every original stays in a checkpoint, one call away.
				</p>

				<div ref={ref} className="mx-auto mt-16 max-w-6xl sm:mt-20">
					<ContextWindow active={inView} />
				</div>
			</div>
		</section>
	)
}
