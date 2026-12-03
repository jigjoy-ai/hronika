"use client"

import { Check, GitBranch, Sparkles, Undo2, Wrench } from "lucide-react"
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react"

/* ------------------------------------------------------------------ */
/* Animation helpers                                                   */
/* ------------------------------------------------------------------ */

/** True once the element has scrolled into view. */
function useInView<T extends Element>() {
	const ref = useRef<T>(null)
	const [inView, setInView] = useState(false)
	useEffect(() => {
		const el = ref.current
		if (!el) return
		const io = new IntersectionObserver(([e]) => e.isIntersecting && setInView(true), { threshold: 0.3 })
		io.observe(el)
		return () => io.disconnect()
	}, [])
	return [ref, inView] as const
}

const reducedQuery = "(prefers-reduced-motion: reduce)"

function usePrefersReducedMotion() {
	return useSyncExternalStore(
		(onChange) => {
			const mq = window.matchMedia(reducedQuery)
			mq.addEventListener("change", onChange)
			return () => mq.removeEventListener("change", onChange)
		},
		() => window.matchMedia(reducedQuery).matches,
		() => false,
	)
}

/**
 * A looping step counter: 0, 1, … last, then holds for `hold` ticks and starts over.
 * Shows `last` when motion is reduced or before the section is visible.
 */
function useTicker(last: number, ms: number, active: boolean, hold = 3) {
	const reduced = usePrefersReducedMotion()
	const running = active && !reduced
	const [i, setI] = useState(0)
	useEffect(() => {
		if (!running) return
		const id = setInterval(() => setI((n) => (n + 1) % (last + 1 + hold)), ms)
		return () => clearInterval(id)
	}, [running, last, ms, hold])
	return running ? Math.min(i, last) : last
}

/* ------------------------------------------------------------------ */
/* Shared bits                                                         */
/* ------------------------------------------------------------------ */

type Kind = "inference" | "tool"

function KindIcon({ kind, muted = false }: { kind: Kind; muted?: boolean }) {
	const Icon = kind === "inference" ? Sparkles : Wrench
	return (
		<span
			className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors duration-500 ${
				muted ? "border-line bg-white text-muted/60" : "border-line bg-white text-foreground"
			}`}
		>
			<Icon aria-hidden className="h-3.5 w-3.5" strokeWidth={2} />
		</span>
	)
}

function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
	return (
		<div
			className={`flex min-h-[340px] w-full flex-col rounded-xl border border-black/[0.06] bg-white text-left shadow-[0_1px_2px_rgba(0,0,0,0.04),0_16px_40px_-12px_rgba(0,0,0,0.14)] ${className}`}
		>
			{children}
		</div>
	)
}

/* ------------------------------------------------------------------ */
/* 01 Record                                                           */
/* ------------------------------------------------------------------ */

const recordSteps: { kind: Kind; type: string; label: ReactNode }[] = [
	{ kind: "inference", type: "inference_request", label: <>Find a flight to <b className="font-medium">SFO</b> on Friday</> },
	{ kind: "tool", type: "tool_call_request", label: <>search_flights(&#123; to: &quot;SFO&quot; &#125;)</> },
	{ kind: "tool", type: "tool_call_result", label: <>12 flights found</> },
	{ kind: "inference", type: "inference_result", label: <>UA 837 at 9:40 fits best</> },
]

function RecordVisual({ active }: { active: boolean }) {
	// two ticks per row: appear, then "Saved"
	const t = useTicker(recordSteps.length * 2, 650, active)
	const saved = recordSteps.filter((_, i) => t >= i * 2 + 1).length
	return (
		<Card>
			<div className="flex items-center justify-between border-b border-line px-3 py-2 font-mono text-[11px] text-muted">
				<span>loop · 6f1c…9c41</span>
				<span className="tabular-nums">{saved} checkpoints</span>
			</div>
			<ul className="space-y-1.5 p-2.5">
				{recordSteps.map((s, i) => {
					const shown = t >= i * 2
					const isSaved = t >= i * 2 + 1
					return (
						<li
							key={s.type}
							className={`rounded-lg border px-2.5 py-2 transition-all duration-500 ${
								shown ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0"
							} ${isSaved ? "border-line bg-white" : "border-accent/40 bg-accent/[0.04]"}`}
						>
							<div className="flex items-center justify-between gap-2">
								<span className="flex items-center gap-1.5 font-mono text-[11px] text-muted">
									<KindIcon kind={s.kind} />
									{s.type}
								</span>
								<span
									className={`flex items-center gap-1 text-[11px] font-medium text-accent transition-opacity duration-300 ${
										isSaved ? "opacity-100" : "opacity-0"
									}`}
								>
									<Check aria-hidden className="h-3 w-3" strokeWidth={2.5} />
									Saved
								</span>
							</div>
							<p className="mt-1 truncate pl-[30px] text-[13px] text-foreground">{s.label}</p>
						</li>
					)
				})}
			</ul>
		</Card>
	)
}

/* ------------------------------------------------------------------ */
/* 02 Rewind                                                           */
/* ------------------------------------------------------------------ */

const rewindSteps: { kind: Kind; label: string; bad?: string }[] = [
	{ kind: "inference", label: "Find a flight to SFO" },
	{ kind: "tool", label: "search_flights → 12 flights" },
	{ kind: "inference", label: "Picked UA 837", bad: "Sold out" },
	{ kind: "tool", label: "book_flight(UA 837)", bad: "Failed" },
	{ kind: "tool", label: "book_flight(UA 837)", bad: "Failed" },
	{ kind: "inference", label: "Booked a hotel instead", bad: "Off track" },
]
const REWIND_TARGET = 1 // back to "search_flights"

function RewindVisual({ active }: { active: boolean }) {
	const last = rewindSteps.length - 1
	const undos = last - REWIND_TARGET
	// t = 0: everything in context, then one undo per tick
	const t = useTicker(undos, 900, active, 3)
	const cursor = last - t
	const inContext = rewindSteps.slice(0, cursor + 1)
	const failures = inContext.filter((s) => s.bad).length
	const ROW = 34
	return (
		<Card>
			<div className="flex items-center justify-between border-b border-line px-3 py-2">
				<span className="font-mono text-[11px] text-muted tabular-nums">
					cursor {cursor + 1}/{rewindSteps.length}
				</span>
				<span
					key={t}
					className={`flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[11px] ${
						t > 0 ? "undo-press border-foreground text-foreground" : "border-line text-muted"
					}`}
				>
					<Undo2 aria-hidden className="h-3 w-3" /> undo
				</span>
			</div>
			<div className="relative flex-1 px-3 py-2.5">
				{/* rail */}
				<span aria-hidden className="absolute left-[19px] w-px bg-line" style={{ top: 10 + ROW / 2, height: ROW * last }} />
				<span
					aria-hidden
					className="absolute left-[19px] w-px bg-foreground transition-all duration-500"
					style={{ top: 10 + ROW / 2, height: ROW * cursor }}
				/>
				{/* cursor */}
				<span
					aria-hidden
					className="absolute left-[14px] h-[11px] w-[11px] transition-all duration-500"
					style={{ top: 10 + ROW / 2 + ROW * cursor - 5 }}
				>
					<span className="pulse-ring absolute inset-0 rounded-full bg-accent" />
					<span className="absolute inset-0 rounded-full bg-accent ring-2 ring-white" />
				</span>
				<ul>
					{rewindSteps.map((s, i) => {
						const out = i > cursor
						return (
							<li key={i} className="flex items-center gap-2 pl-6" style={{ height: ROW }}>
								<span
									aria-hidden
									className={`-ml-[20px] mr-[11px] h-[7px] w-[7px] shrink-0 rounded-full border transition-colors duration-500 ${
										i === cursor ? "opacity-0" : out ? "border-line bg-white" : "border-foreground bg-foreground"
									}`}
								/>
								<KindIcon kind={s.kind} muted={out} />
								<span
									className={`min-w-0 flex-1 truncate text-[13px] transition-colors duration-500 ${
										out ? "text-muted/50 line-through decoration-muted/40" : "text-foreground"
									}`}
								>
									{s.label}
								</span>
								{s.bad && (
									<span
										className={`shrink-0 rounded px-1.5 py-0.5 text-[11px] transition-colors duration-500 ${
											out ? "bg-black/[0.03] text-muted/50" : "bg-red-50 text-red-500"
										}`}
									>
										{s.bad}
									</span>
								)}
							</li>
						)
					})}
				</ul>
			</div>
			<div className="flex items-center justify-between border-t border-line px-3 py-2 font-mono text-[11px]">
				<span className="text-muted">context</span>
				<span className={`tabular-nums transition-colors duration-500 ${failures ? "text-red-500" : "text-accent"}`}>
					{inContext.length} steps · {failures ? `${failures} bad` : "clean"}
				</span>
			</div>
		</Card>
	)
}

/* ------------------------------------------------------------------ */
/* 03 Resume                                                           */
/* ------------------------------------------------------------------ */

type ResumeRow = { kind: Kind; label: string; time: string; attempt: 1 | 2; badge?: "Failed" | "Attempt 2" }
const resumeRows: ResumeRow[] = [
	{ kind: "inference", label: "Find a flight to SFO", time: "0:02", attempt: 1 },
	{ kind: "tool", label: "Searched flights", time: "0:05", attempt: 1 },
	{ kind: "inference", label: "Picked UA 837", time: "0:09", attempt: 1 },
	{ kind: "tool", label: "Book UA 837", time: "0:11", attempt: 1, badge: "Failed" },
	{ kind: "inference", label: "Picked UA 1157", time: "0:14", attempt: 2, badge: "Attempt 2" },
	{ kind: "tool", label: "Book UA 1157", time: "0:16", attempt: 2 },
	{ kind: "inference", label: "Booked UA 1157 ✓", time: "0:18", attempt: 2 },
]
const BRANCH_FROM = 1 // the last good checkpoint
const FIRST_RETRY = 4
// ticks: rows 0-3 appear (0-3), rewind (4), attempt 2 rows appear (5-7)
const REWIND_TICK = 4

function ResumeVisual({ active }: { active: boolean }) {
	const t = useTicker(7, 850, active, 4)
	const rewound = t >= REWIND_TICK
	const visible = (i: number) => (i < FIRST_RETRY ? t >= i : t >= i + 1)
	const shown = resumeRows.filter((_, i) => visible(i))
	const current = rewound && t === REWIND_TICK ? BRANCH_FROM : shown.length - 1

	const ROW = 32
	const y = (i: number) => 8 + ROW / 2 + ROW * i
	const MAIN = 10
	const BRANCH = 22
	const lastRetry = Math.max(FIRST_RETRY, ...resumeRows.map((_, i) => i).filter((i) => i >= FIRST_RETRY && visible(i)))
	const branchPath = `M${MAIN} ${y(BRANCH_FROM)} C ${MAIN} ${y(BRANCH_FROM) + 22}, ${BRANCH} ${y(BRANCH_FROM) + 10}, ${BRANCH} ${
		y(BRANCH_FROM) + 34
	} L ${BRANCH} ${y(lastRetry)}`

	return (
		<Card>
			<div className="flex items-center gap-2 border-b border-line px-3 py-2">
				<GitBranch aria-hidden className="h-3.5 w-3.5 text-muted" />
				<span className="text-[13px] font-medium">Checkpoints</span>
				<span className="ml-auto shrink-0 font-mono text-[11px] text-muted tabular-nums">
					{shown.length} steps · {t > REWIND_TICK ? 2 : 1} {t > REWIND_TICK ? "attempts" : "attempt"}
				</span>
			</div>
			<div className="relative px-2 py-2">
				<svg aria-hidden className="pointer-events-none absolute left-2 top-0 h-full w-8 overflow-visible">
					{/* main line, first attempt */}
					{t >= 1 && (
						<line x1={MAIN} x2={MAIN} y1={y(0)} y2={y(BRANCH_FROM)} className="stroke-accent" strokeWidth={1.5} />
					)}
					{t >= 2 && (
						<line
							x1={MAIN}
							x2={MAIN}
							y1={y(BRANCH_FROM)}
							y2={y(Math.min(t, FIRST_RETRY - 1))}
							className={`transition-colors duration-500 ${rewound ? "stroke-line" : "stroke-accent"}`}
							strokeWidth={1.5}
						/>
					)}
					{/* branch for attempt 2 */}
					{t > REWIND_TICK && (
						<path d={branchPath} fill="none" className="draw-in stroke-accent" strokeWidth={1.5} />
					)}
					{/* dots */}
					{resumeRows.map((r, i) => {
						if (!visible(i)) return null
						const x = r.attempt === 2 ? BRANCH : MAIN
						const faded = rewound && r.attempt === 1 && i > BRANCH_FROM
						const isCurrent = i === current
						return (
							<g key={i}>
								{isCurrent && <circle cx={x} cy={y(i)} r={7} className="fill-accent/20" />}
								<circle
									cx={x}
									cy={y(i)}
									r={isCurrent ? 4.5 : 3}
									strokeWidth={1.5}
									className={`transition-colors duration-500 ${
										faded ? "fill-white stroke-line" : isCurrent ? "fill-accent stroke-accent" : "fill-white stroke-accent"
									}`}
								/>
							</g>
						)
					})}
				</svg>

				<ul className="pl-8">
					{resumeRows.map((r, i) => {
						const faded = rewound && r.attempt === 1 && i > BRANCH_FROM
						return (
							<li
								key={i}
								className={`flex items-center gap-2 rounded-md pr-1 transition-all duration-500 ${
									visible(i) ? "opacity-100" : "opacity-0"
								} ${i === current ? "bg-accent/[0.06]" : ""}`}
								style={{ height: ROW }}
							>
								<KindIcon kind={r.kind} muted={faded} />
								<span
									className={`min-w-0 truncate text-[13px] transition-colors duration-500 ${
										faded ? "text-muted/50" : "text-foreground"
									}`}
								>
									{r.label}
								</span>
								{r.badge === "Failed" && (
									<span
										className={`shrink-0 rounded px-1.5 py-0.5 text-[11px] transition-colors duration-500 ${
											faded ? "bg-red-50/60 text-red-400/60" : "bg-red-50 text-red-500"
										}`}
									>
										Failed
									</span>
								)}
								{r.badge === "Attempt 2" && (
									<span className="shrink-0 rounded bg-black/[0.05] px-1.5 py-0.5 text-[11px] text-foreground/70">
										Attempt 2
									</span>
								)}
								<span
									className={`ml-auto shrink-0 font-mono text-[11px] tabular-nums ${faded ? "text-muted/40" : "text-muted"}`}
								>
									{r.time}
								</span>
							</li>
						)
					})}
				</ul>
			</div>
		</Card>
	)
}

/* ------------------------------------------------------------------ */
/* Section                                                             */
/* ------------------------------------------------------------------ */

const columns = [
	{
		n: "01",
		tag: "record",
		title: "Save every step as a checkpoint",
		body: "Each inference and tool call goes into the loop in order, with its parameters, result and agent state.",
		Visual: RecordVisual,
	},
	{
		n: "02",
		tag: "rewind",
		title: "Rewind past the mistake",
		body: "Undo to the last good checkpoint. The failed steps leave the context, but nothing is deleted.",
		Visual: RewindVisual,
	},
	{
		n: "03",
		tag: "resume",
		title: "Continue from the good checkpoint",
		body: "The next attempt picks up from there. The failed one fades back but stays in the loop, so you can still inspect it.",
		Visual: ResumeVisual,
	},
]

export function HowItWorks() {
	const [ref, inView] = useInView<HTMLDivElement>()
	return (
		<section id="how-it-works" className="relative bg-white">
			<div className="mx-auto w-full max-w-[1600px] px-6 py-24 sm:py-32 lg:px-10">
				<p className="text-center font-mono text-xs uppercase tracking-[0.2em] text-muted">[ how it works ]</p>
				<h2 className="mt-6 text-center text-4xl font-medium tracking-tight sm:text-6xl">
					Record. Rewind. Resume<span className="text-accent">.</span>
				</h2>

				<div ref={ref} className="mt-16 grid border border-line sm:mt-20 lg:grid-cols-3">
					{columns.map(({ n, tag, title, body, Visual }, i) => (
						<div
							key={tag}
							className={`flex flex-col p-6 sm:p-8 xl:p-10 ${i > 0 ? "border-t border-line lg:border-l lg:border-t-0" : ""}`}
						>
							<p className="font-mono text-[11px] uppercase tracking-wider text-muted">
								[ {n} {tag} ]
							</p>
							<h3 className="mt-4 text-lg font-medium">{title}</h3>
							<p className="mt-2 text-sm leading-relaxed text-muted lg:min-h-[4.25rem]">{body}</p>
							<div className="mx-auto mt-8 flex w-full max-w-[520px] flex-1">
								<Visual active={inView} />
							</div>
						</div>
					))}
				</div>
			</div>
		</section>
	)
}
