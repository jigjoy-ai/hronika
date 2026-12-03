"use client"

import { BookmarkCheck, Check, GitBranch, Undo2, X } from "lucide-react"
import { BrandLogo, brands, type Brand } from "./brand-logos"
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
/* Shared: brand chip                                                  */
/* ------------------------------------------------------------------ */

function LogoChip({ brand, muted = false, size = "sm" }: { brand: Brand; muted?: boolean; size?: "sm" | "lg" }) {
	return (
		<span
			className={`relative flex shrink-0 items-center justify-center border border-line bg-white transition-all duration-500 ${
				size === "lg" ? "h-10 w-10 rounded-full" : "h-6 w-6 rounded-md"
			} ${muted ? "opacity-35 grayscale" : ""}`}
		>
			<BrandLogo brand={brand} className={size === "lg" ? "h-[18px] w-[18px]" : "h-3.5 w-3.5"} />
		</span>
	)
}

/* ------------------------------------------------------------------ */
/* 01 Record                                                           */
/* ------------------------------------------------------------------ */

const recordSteps: { brand: Brand; running: string; done: string; chips?: string[] }[] = [
	{ brand: "claude", running: "Asking Claude for flights to SFO", done: "Asked Claude for flights to SFO" },
	{
		brand: "expedia",
		running: "Searching flights on Expedia",
		done: "Searched flights on Expedia",
		chips: ["UA 837 · 9:40", "AA 1021 · 11:15", "+10 more"],
	},
	{ brand: "claude", running: "Choosing the best flight", done: "Chose UA 837 at 9:40" },
	{ brand: "stripe", running: "Paying with Stripe", done: "Paid $249 with Stripe" },
	{ brand: "googlecalendar", running: "Adding the trip to Calendar", done: "Added the trip to Calendar" },
]

function RecordVisual({ active }: { active: boolean }) {
	// two ticks per step (running → saved), plus a final "finished" tick
	const last = recordSteps.length * 2
	const t = useTicker(last, 800, active, 4)
	const finished = t === last
	const saved = Math.min(recordSteps.length, Math.floor((t + 1) / 2))
	const lastSaved = saved - 1

	return (
		<div className="flex w-full flex-col text-left lg:min-h-[340px]">
			<div className="flex items-center justify-between text-sm">
				<span className="flex items-center gap-2">
					<span className={`h-2 w-2 rounded-full bg-accent ${finished ? "" : "animate-pulse"}`} />
					{finished ? <span>Worked for 9s</span> : <span className="shimmer">Working</span>}
				</span>
				<span className="text-xs text-muted tabular-nums">
					{saved} {saved === 1 ? "checkpoint" : "checkpoints"} saved
				</span>
			</div>

			<ol className="relative mt-5">
				{recordSteps.map((s, i) => {
					if (t < i * 2) return null
					const running = t === i * 2
					const isSaved = !running
					const isLast = i === recordSteps.length - 1
					return (
						<li key={i} className="step-in relative flex gap-3 pb-4">
							{/* rail */}
							{!isLast && t > i * 2 + 1 && <span className="absolute bottom-0 left-[11px] top-7 w-px bg-line" />}
							<LogoChip brand={s.brand} />
							<div className="min-w-0 flex-1 pt-0.5">
								<div className="flex items-center gap-2">
									<span className={`truncate text-sm ${running ? "shimmer" : "text-foreground"}`}>
										{running ? s.running : s.done}
									</span>
									{isSaved && (
										<span className="relative ml-auto flex h-5 shrink-0 items-center">
											{i === lastSaved ? (
												<span
													key={`saved-${i}`}
													className="save-pop flex items-center gap-1 rounded-full bg-accent/10 px-2 py-0.5 text-[11px] font-medium text-accent"
												>
													<BookmarkCheck aria-hidden className="h-3 w-3" strokeWidth={2.5} />
													Saved
												</span>
											) : (
												<span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-accent" />
											)}
										</span>
									)}
								</div>
								{s.chips && isSaved && (
									<div className="mt-2 flex flex-wrap gap-1.5">
										{s.chips.map((c) => (
											<span
												key={c}
												className="rounded-md border border-line bg-white px-2 py-0.5 text-[11px] text-muted shadow-sm shadow-black/[0.03]"
											>
												{c}
											</span>
										))}
									</div>
								)}
							</div>
						</li>
					)
				})}
				{finished && (
					<li className="step-in flex items-center gap-3">
						<span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent text-white">
							<Check aria-hidden className="h-3.5 w-3.5" strokeWidth={3} />
						</span>
						<span className="text-sm font-medium">Every step saved as a checkpoint</span>
					</li>
				)}
			</ol>
		</div>
	)
}

/* ------------------------------------------------------------------ */
/* 02 Rewind                                                           */
/* ------------------------------------------------------------------ */

const rewindSteps: { brand: Brand; label: string; bad?: boolean }[] = [
	{ brand: "claude", label: "Asked Claude" },
	{ brand: "expedia", label: "Searched Expedia" },
	{ brand: "stripe", label: "Payment declined", bad: true },
	{ brand: "stripe", label: "Payment declined", bad: true },
	{ brand: "claude", label: "Booked a hotel instead", bad: true },
]
const REWIND_TARGET = 1 // back to "Searched Expedia"

function badInContext(cursor: number) {
	const n = rewindSteps.slice(0, cursor + 1).filter((s) => s.bad).length
	return `${n} bad ${n === 1 ? "step" : "steps"} in context`
}

function RewindVisual({ active }: { active: boolean }) {
	const last = rewindSteps.length - 1
	const t = useTicker(last - REWIND_TARGET, 1100, active, 3)
	const cursor = last - t
	const done = cursor === REWIND_TARGET
	const pct = (i: number) => (i / last) * 100

	return (
		<div className="flex w-full flex-col text-left lg:min-h-[340px]">
			<div className="flex items-center justify-between text-sm">
				<span className="flex items-center gap-2">
					<span className="h-2 w-2 rounded-full bg-accent" />
					Agent run
				</span>
				<span
					key={t}
					className={`flex items-center gap-1.5 rounded-full border bg-white px-3 py-1 text-xs shadow-sm shadow-black/[0.04] ${
						t > 0 ? "undo-press border-foreground/20" : "border-line"
					}`}
				>
					<Undo2 aria-hidden className="h-3.5 w-3.5" />
					Undo
					<kbd className="font-mono text-[10px] text-muted">⌘Z</kbd>
				</span>
			</div>

			{/* horizontal checkpoints */}
			<div className="relative mx-5 mt-12 h-[76px]">
				<span className="absolute left-0 right-0 top-5 h-px border-t border-dashed border-line" />
				<span
					className="absolute left-0 top-5 h-px bg-foreground/70 transition-all duration-700"
					style={{ width: `${pct(cursor)}%` }}
				/>
				{rewindSteps.map((s, i) => {
					const out = i > cursor
					const isCursor = i === cursor
					return (
						<div
							key={i}
							className="absolute top-0 flex w-20 -translate-x-1/2 flex-col items-center"
							style={{ left: `${pct(i)}%` }}
						>
							<span className="relative">
								{isCursor && (
									<>
										<span className="pulse-ring absolute -inset-1 rounded-full bg-accent/40" />
										<span className="absolute -inset-1 rounded-full ring-2 ring-accent" />
									</>
								)}
								<LogoChip brand={s.brand} muted={out} size="lg" />
								{s.bad && (
									<span
										className={`absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full border-2 border-white bg-red-500 text-white transition-opacity duration-500 ${
											out ? "opacity-30" : ""
										}`}
									>
										<X aria-hidden className="h-2.5 w-2.5" strokeWidth={3} />
									</span>
								)}
							</span>
							<span
								className={`mt-2 w-full truncate text-center text-[11px] transition-colors duration-500 ${
									isCursor ? "font-medium text-accent" : out ? "text-muted/40" : "text-muted"
								}`}
							>
								{brands[s.brand].title}
							</span>
						</div>
					)
				})}
			</div>

			{/* status, changing in place */}
			<div className="mt-8 flex justify-center">
				<span
					key={t}
					className="step-in flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-1.5 text-sm shadow-sm shadow-black/[0.04]"
				>
					{t === 0 ? (
						<>
							<span className="h-2 w-2 rounded-full bg-red-500" />
							<span className="text-foreground">Off track: {rewindSteps[last].label.toLowerCase()}</span>
						</>
					) : done ? (
						<>
							<Check aria-hidden className="h-4 w-4 text-accent" strokeWidth={2.5} />
							<span className="text-foreground">Back at “{rewindSteps[cursor].label}”</span>
						</>
					) : (
						<>
							<Undo2 aria-hidden className="h-4 w-4 text-muted" />
							<span className="shimmer">Undid “{rewindSteps[cursor + 1].label}”</span>
						</>
					)}
				</span>
			</div>
			<p
				className={`mt-3 text-center text-xs transition-colors duration-500 ${done ? "text-accent" : "text-muted"}`}
			>
				{done ? "Context is clean again" : badInContext(cursor)}
			</p>
		</div>
	)
}

/* ------------------------------------------------------------------ */
/* 03 Resume                                                           */
/* ------------------------------------------------------------------ */

type ResumeRow = { brand: Brand; label: string; time: string; attempt: 1 | 2; badge?: "Failed" | "Attempt 2" }
const resumeRows: ResumeRow[] = [
	{ brand: "claude", label: "Asked for a flight to SFO", time: "0:02", attempt: 1 },
	{ brand: "expedia", label: "Searched flights", time: "0:05", attempt: 1 },
	{ brand: "claude", label: "Chose UA 837", time: "0:09", attempt: 1 },
	{ brand: "stripe", label: "Paid for UA 837", time: "0:11", attempt: 1, badge: "Failed" },
	{ brand: "claude", label: "Chose UA 1157", time: "0:14", attempt: 2, badge: "Attempt 2" },
	{ brand: "stripe", label: "Paid for UA 1157", time: "0:16", attempt: 2 },
	{ brand: "gmail", label: "Emailed the itinerary", time: "0:18", attempt: 2 },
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
								<LogoChip brand={r.brand} muted={faded} />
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
