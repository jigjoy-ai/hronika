"use client"

import { GitBranch } from "lucide-react"
import { BrandLogo, type Brand } from "./brand-logos"
import { type ReactNode } from "react"
import { useInView, useTicker } from "@/lib/use-animation"

function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
	return (
		<div
			className={`flex w-full flex-col rounded-xl border border-black/[0.06] bg-white text-left shadow-[0_1px_2px_rgba(0,0,0,0.04),0_16px_40px_-12px_rgba(0,0,0,0.14)] ${className}`}
		>
			{children}
		</div>
	)
}

/* ------------------------------------------------------------------ */
/* Shared: brand chip                                                  */
/* ------------------------------------------------------------------ */

function LogoChip({ brand, muted = false }: { brand: Brand; muted?: boolean }) {
	return (
		<span
			className={`relative flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-line bg-white transition-all duration-500 ${
				muted ? "opacity-35 grayscale" : ""
			}`}
		>
			<BrandLogo brand={brand} className="h-3.5 w-3.5" />
		</span>
	)
}

/* ------------------------------------------------------------------ */
/* Resume                                                              */
/* ------------------------------------------------------------------ */

type ResumeRow = { brand: Brand; label: string; time: string; attempt: 1 | 2; badge?: "Failed" | "Attempt 2" }
const resumeRows: ResumeRow[] = [
	{ brand: "github", label: "Read issue #128", time: "0:02", attempt: 1 },
	{ brand: "claude", label: "Planned the fix", time: "0:05", attempt: 1 },
	{ brand: "claude", label: "Edited login.ts", time: "0:09", attempt: 1 },
	{ brand: "githubactions", label: "Tests failed", time: "0:11", attempt: 1, badge: "Failed" },
	{ brand: "openai", label: "Edited session.ts", time: "0:14", attempt: 2, badge: "Attempt 2" },
	{ brand: "githubactions", label: "Tests pass", time: "0:16", attempt: 2 },
	{ brand: "github", label: "Opened pull request #129", time: "0:18", attempt: 2 },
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

const guides = [
	{
		n: "01",
		tag: "record",
		title: "Save every step as a checkpoint",
		body: "Each inference and tool call goes into the loop in order, with its parameters, result and agent state.",
	},
	{
		n: "02",
		tag: "rewind",
		title: "Rewind past the mistake",
		body: "Undo to the last good checkpoint. The failed steps leave the context, but nothing is deleted.",
	},
	{
		n: "03",
		tag: "resume",
		title: "Continue from the good checkpoint",
		body: "The next attempt picks up from there. The failed one fades back but stays in the loop, so you can still inspect it.",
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

				<div ref={ref} className="mt-16 grid border border-line sm:mt-20 lg:grid-cols-2">
					<ol>
						{guides.map(({ n, tag, title, body }, i) => (
							<li key={tag} className={`p-6 sm:p-8 xl:p-10 ${i > 0 ? "border-t border-line" : ""}`}>
								<p className="font-mono text-[11px] uppercase tracking-wider text-muted">
									[ {n} {tag} ]
								</p>
								<h3 className="mt-4 text-lg font-medium">{title}</h3>
								<p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">{body}</p>
							</li>
						))}
					</ol>
					<div className="flex items-center justify-center border-t border-line p-6 sm:p-8 lg:border-l lg:border-t-0 xl:p-10">
						<div className="w-full max-w-[520px]">
							<ResumeVisual active={inView} />
						</div>
					</div>
				</div>
			</div>
		</section>
	)
}
