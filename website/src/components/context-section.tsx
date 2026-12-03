"use client"

import { FileCode2, LayoutPanelLeft } from "lucide-react"
import { BrandLogo, type Brand } from "./brand-logos"
import { useCountUp, useInView, useTicker } from "@/lib/use-animation"

/* ------------------------------------------------------------------ */
/* Data: one Claude agent's context window                             */
/* ------------------------------------------------------------------ */

type Kind = "system" | "tools" | "memory" | "file" | "chat" | "result" | "failed" | "summary"
type Fate = "summarized" | "dropped"

type Block = { label: string; tokens: number; kind: Kind; brand?: Brand; file?: boolean }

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
		{ label: "System prompt", tokens: 6.2, kind: "system" },
		{ label: "Tool definitions", tokens: 14.8, kind: "tools" },
	],
	[
		{ label: "Project memory", tokens: 9.4, kind: "memory" },
		{ label: "Issue #128", tokens: 8.2, kind: "file", brand: "github" },
	],
	[
		{ label: "session.ts", tokens: 17.6, kind: "file", file: true },
		{ label: "login.ts", tokens: 23.8, kind: "file", file: true },
	],
	[
		{ label: "Diff · session.ts", tokens: 11.8, kind: "file", file: true },
		{ label: "Chat", tokens: 42.9, kind: "chat", brand: "claude" },
	],
	[
		{ label: "Test runs · 20×", tokens: 21.2, kind: "result", brand: "githubactions" },
		{ label: "Patched the wrong file", tokens: 15.6, kind: "failed" },
	],
	[{ label: "Search results", tokens: 22.4, kind: "result" }],
]
const SUMMARY_COLUMN = 3

// the compaction, one checkpoint per step
const steps: { target: string; fate: Fate; done: string; doing: string; into?: number }[] = [
	{ target: "Patched the wrong file", fate: "dropped", done: "Dropped the failed attempt", doing: "Dropping the failed attempt" },
	{ target: "Test runs · 20×", fate: "summarized", done: "Summarized 20 test runs", doing: "Summarizing 20 test runs", into: 2.1 },
	{ target: "Search results", fate: "summarized", done: "Summarized search results", doing: "Summarizing search results", into: 1.9 },
	{ target: "Chat", fate: "summarized", done: "Summarized the chat", doing: "Summarizing the chat", into: 4.6 },
]
const stepOf = new Map(steps.map((s, i) => [s.target, i]))

const LIMIT = 200
const all = columns.flat()
const tokensOf = new Map(all.map((b) => [b.label, b.tokens]))
const BEFORE = all.reduce((n, b) => n + b.tokens, 0) // ≈ 194k

const k = (n: number) => (n >= 100 ? `${Math.round(n)}k` : `${n.toFixed(1)}k`)

/* ------------------------------------------------------------------ */
/* Timeline: t = 0 full, then per step: mark (odd t), apply (even t)   */
/* ------------------------------------------------------------------ */

const LAST = steps.length * 2

function stateAt(t: number) {
	const applied = Math.floor(t / 2)
	const marking = t % 2 === 1 ? Math.floor(t / 2) : -1
	const done = steps.slice(0, applied)
	const removed = done.reduce((n, s) => n + (tokensOf.get(s.target) ?? 0), 0)
	const summary = done.reduce((n, s) => n + (s.into ?? 0), 0)
	return {
		applied,
		marking,
		summary,
		used: BEFORE - removed + summary,
		summarizedCount: done.filter((s) => s.fate === "summarized").length,
		droppedCount: done.filter((s) => s.fate === "dropped").length,
	}
}

/* ------------------------------------------------------------------ */
/* Pieces                                                              */
/* ------------------------------------------------------------------ */

function Tile({ b, t }: { b: Block; t: number }) {
	const s = kindStyle[b.kind]
	const step = stepOf.get(b.label)
	const target = step === undefined ? undefined : steps[step]
	const marked = step !== undefined && t >= step * 2 + 1
	const gone = step !== undefined && t >= step * 2 + 2
	return (
		<div
			className={`min-h-0 overflow-hidden transition-all duration-700 ease-in-out ${gone ? "opacity-0" : "opacity-100"}`}
			style={{ flexGrow: gone ? 0 : b.tokens, flexBasis: 0, padding: gone ? 0 : 3 }}
		>
			<div
				className={`h-full rounded-md border px-2.5 py-2 transition-colors duration-500 ${s.box} ${
					marked && target?.fate === "summarized" ? "border-dashed !border-accent/70" : ""
				} ${marked && target?.fate === "dropped" ? "opacity-60" : ""}`}
			>
				<div className={`flex min-w-0 items-center gap-1.5 text-[13px] font-medium ${s.text}`}>
					{b.brand && <BrandLogo brand={b.brand} className="h-3.5 w-3.5 shrink-0" />}
					{b.file && <FileCode2 aria-hidden className="h-3.5 w-3.5 shrink-0" />}
					<span className={`truncate ${marked && target?.fate === "dropped" ? "line-through" : ""}`}>{b.label}</span>
				</div>
				<div className="mt-0.5 truncate text-[11px] text-foreground/45">
					{k(b.tokens)} ·{" "}
					<span
						key={marked ? "m" : "u"}
						className={`step-in ${!marked ? "" : target?.fate === "summarized" ? "text-accent" : "text-red-500"}`}
					>
						{marked ? (target?.fate === "dropped" ? "drop" : "summarize") : s.name}
					</span>
				</div>
			</div>
		</div>
	)
}

function SummaryTile({ tokens, parts }: { tokens: number; parts: number }) {
	const shown = tokens > 0
	const s = kindStyle.summary
	return (
		<div
			className={`min-h-0 overflow-hidden transition-all duration-700 ease-in-out ${shown ? "opacity-100" : "opacity-0"}`}
			style={{ flexGrow: tokens, flexBasis: 0, padding: shown ? 3 : 0, minHeight: shown ? 56 : 0 }}
		>
			<div className={`h-full rounded-md border px-2.5 py-2 ${s.box}`}>
				<div className={`flex items-center gap-1.5 text-[13px] font-medium ${s.text}`}>
					<span className="h-2 w-2 shrink-0 rounded-full bg-accent" />
					<span className="truncate">Summary</span>
				</div>
				<div className="mt-0.5 truncate text-[11px] text-foreground/45 tabular-nums">
					{k(tokens)} · from {parts}
				</div>
			</div>
		</div>
	)
}

/**
 * Read from the back: the newest checkpoint sits on the right, and each
 * compaction step moves the cursor one checkpoint to the left.
 */
function CheckpointIndicator({ step }: { step: number }) {
	const count = steps.length + 1
	const current = count - 1 - step // index from the left
	return (
		<div className="flex items-center gap-2.5">
			<div className="flex items-center" aria-hidden>
				{Array.from({ length: count }, (_, i) => (
					<div key={i} className="flex items-center">
						{i > 0 && (
							<span className={`h-px w-3.5 transition-colors duration-500 ${i > current ? "bg-foreground/60" : "bg-line"}`} />
						)}
						<span
							className={`rounded-full border transition-all duration-500 ${
								i === current
									? "h-3 w-3 border-accent bg-accent ring-[3px] ring-accent/15"
									: i > current
										? "h-2 w-2 border-foreground/60 bg-foreground/60"
										: "h-2 w-2 border-line bg-white"
							}`}
						/>
					</div>
				))}
			</div>
			<span className="font-mono text-xs text-muted tabular-nums">
				checkpoint <span className="text-foreground">#{current + 1}</span>
			</span>
		</div>
	)
}

/* ------------------------------------------------------------------ */
/* The context window                                                  */
/* ------------------------------------------------------------------ */

function ContextWindow({ active }: { active: boolean }) {
	const t = useTicker(LAST, 1500, active, 3)
	const st = stateAt(t)
	const used = useCountUp(st.used, 900)
	const pct = Math.round((used / LIMIT) * 100)
	const free = LIMIT - st.used

	const colGrow = (col: Block[], i: number) =>
		col.reduce((n, b) => {
			const step = stepOf.get(b.label)
			return n + (step !== undefined && t >= step * 2 + 2 ? 0 : b.tokens)
		}, 0) + (i === SUMMARY_COLUMN ? st.summary : 0)

	const status =
		st.marking >= 0
			? { text: steps[st.marking].doing, muted: true }
			: st.applied > 0
				? { text: steps[st.applied - 1].done, muted: false }
				: { text: "Context almost full", muted: false }

	return (
		<div className="overflow-hidden rounded-2xl border border-black/[0.06] bg-white text-left shadow-[0_1px_2px_rgba(0,0,0,0.04),0_24px_60px_-20px_rgba(0,0,0,0.18)]">
			<div className="overflow-x-auto">
				<div className="min-w-[820px]">
					{/* header */}
					<div className="flex items-center gap-3 border-b border-line px-5 py-3">
						<LayoutPanelLeft aria-hidden className="h-4 w-4 text-accent" />
						<span className="text-sm font-medium">Context</span>
						<span className="flex items-center gap-1.5 rounded-lg border border-line px-2 py-1 text-xs text-foreground/80">
							<BrandLogo brand="claude" className="h-3.5 w-3.5" />
							Bug fixer
							<span className="rounded bg-black/[0.05] px-1.5 font-mono text-[10px] text-muted">200k</span>
						</span>

						<div className="ml-auto flex items-center gap-4">
							<span
								key={status.text}
								className={`step-in hidden text-xs md:inline ${status.muted ? "text-muted" : "text-foreground/80"}`}
							>
								{status.text}
							</span>
							<CheckpointIndicator step={st.applied} />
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
						{columns.map((col, i) => (
							<div
								key={i}
								className="flex min-w-0 flex-col transition-all duration-700 ease-in-out"
								style={{ flexGrow: colGrow(col, i), flexBasis: 0 }}
							>
								{col.map((b) => (
									<Tile key={b.label} b={b} t={t} />
								))}
								{i === SUMMARY_COLUMN && <SummaryTile tokens={st.summary} parts={st.summarizedCount} />}
							</div>
						))}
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
							{k(BEFORE)} → {k(used)}
						</span>
						<span className={`transition-colors duration-500 ${st.summarizedCount ? "text-accent" : ""}`}>
							{st.summarizedCount} summarized
						</span>
						<span className={`transition-colors duration-500 ${st.droppedCount ? "text-red-500" : ""}`}>
							{st.droppedCount} dropped
						</span>
						<span className="ml-auto flex items-center gap-1.5 text-foreground/70">
							<span className="h-1.5 w-1.5 rounded-full bg-accent" />
							Every state stays in a Hronika checkpoint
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
					Reach your agent&rsquo;s context at any state<span className="text-accent">.</span>
				</h2>
				<p className="mx-auto mt-6 max-w-3xl text-center text-lg leading-relaxed text-muted">
					Hronika records how the context evolves, checkpoint by checkpoint. Go back to any state to engineer the next
					step or compact the context, without losing what came before.
				</p>

				<div ref={ref} className="mx-auto mt-16 max-w-6xl sm:mt-20">
					<ContextWindow active={inView} />
				</div>
			</div>
		</section>
	)
}
