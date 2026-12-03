"use client"

import { Check, Laptop, LoaderCircle, RotateCcw, SquareTerminal } from "lucide-react"
import { BrandLogo } from "./brand-logos"
import { useInView, useTicker } from "@/lib/use-animation"

/* ------------------------------------------------------------------ */
/* Data: the recorded run of the bug fixer                             */
/* ------------------------------------------------------------------ */

type Step =
	| { kind: "model"; label: string }
	| { kind: "tool"; label: string; cmd: string; out: string; artifact?: { name: string; hash: string } }

const run: Step[] = [
	{ kind: "model", label: "Planned the fix" },
	{ kind: "tool", label: "Created a branch", cmd: "git checkout -b fix/safari-login", out: "Switched to a new branch" },
	{
		kind: "tool",
		label: "Edited session.ts",
		cmd: "write_file src/session.ts",
		out: "+12 −4",
		artifact: { name: "session.ts", hash: "3f9a1c" },
	},
	{ kind: "tool", label: "Ran the tests", cmd: "npm test", out: "48 passed" },
	{
		kind: "tool",
		label: "Built the app",
		cmd: "npm run build",
		out: "dist/app.js",
		artifact: { name: "dist/app.js", hash: "9c2e47" },
	},
]
const artifacts = run.flatMap((s, i) => (s.kind === "tool" && s.artifact ? [{ ...s.artifact, step: i }] : []))
const toolCount = run.filter((s) => s.kind === "tool").length

// t = 0: nothing replayed yet; step i runs at t = 2i + 1 and is done at t = 2i + 2
const LAST = run.length * 2
const phaseOf = (i: number, t: number) => (t >= 2 * i + 2 ? "done" : t === 2 * i + 1 ? "running" : "waiting")

/* ------------------------------------------------------------------ */
/* Panes                                                               */
/* ------------------------------------------------------------------ */

function RecordedPane({ t }: { t: number }) {
	const current = t === 0 ? -1 : Math.min(run.length - 1, Math.floor((t - 1) / 2))
	return (
		<div className="flex min-w-0 flex-col">
			<div className="flex items-center gap-2 border-b border-white/10 px-5 py-3 text-sm">
				<Laptop aria-hidden className="h-4 w-4 text-white/60" />
				<span className="font-medium">Recorded run</span>
				<span className="ml-auto hidden truncate font-mono text-[11px] text-white/40 sm:inline">your laptop · loop 6f1c…9c41</span>
			</div>
			<ol className="relative flex-1 px-5 py-4">
				<span className="absolute bottom-7 left-[31px] top-7 w-px bg-white/10" />
				{run.map((s, i) => {
					const phase = phaseOf(i, t)
					const isCurrent = i === current && phase !== "waiting"
					return (
						<li
							key={i}
							className={`relative flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors duration-500 ${
								isCurrent ? "bg-white/[0.06]" : ""
							}`}
						>
							<span className="relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-white/10 bg-[#1b1b1f]">
								{s.kind === "model" ? (
									<BrandLogo brand="claude" className="h-3.5 w-3.5" />
								) : (
									<SquareTerminal aria-hidden className="h-3.5 w-3.5 text-white/70" />
								)}
							</span>
							<span className="min-w-0 flex-1 truncate text-sm text-white/90">{s.label}</span>
							<span className="shrink-0 font-mono text-[11px] text-white/35">{s.kind === "model" ? "model" : "tool"}</span>
							<span
								className={`h-2 w-2 shrink-0 rounded-full transition-colors duration-500 ${
									phase === "done" ? "bg-accent" : isCurrent ? "bg-accent/60" : "bg-white/15"
								}`}
							/>
						</li>
					)
				})}
			</ol>
		</div>
	)
}

function ReplayPane({ t }: { t: number }) {
	return (
		<div className="flex min-w-0 flex-col border-t border-white/10 bg-black/30 md:border-l md:border-t-0">
			<div className="flex items-center gap-2 border-b border-white/10 px-5 py-3 text-sm">
				<BrandLogo brand="docker" className="h-4 w-4" />
				<span className="font-medium">Replay</span>
				<span className="ml-auto hidden truncate font-mono text-[11px] text-white/40 sm:inline">fresh sandbox · sbx-7f3</span>
			</div>
			<div className="flex-1 space-y-3 px-5 py-4 font-mono text-[12.5px] leading-relaxed">
				{run.map((s, i) => {
					const phase = phaseOf(i, t)
					if (phase === "waiting") return null
					return (
						<div key={i} className="step-in">
							{s.kind === "model" ? (
								<div className="flex items-center gap-2 text-white/45">
									<RotateCcw aria-hidden className="h-3.5 w-3.5 shrink-0" />
									<span className="truncate">
										{s.label}: used the recorded answer, no model call
									</span>
								</div>
							) : (
								<>
									<div className="flex items-center gap-2 text-white/90">
										<span className="text-accent">$</span>
										<span className="truncate">{s.cmd}</span>
									</div>
									<div className="mt-0.5 flex h-5 items-center gap-2 pl-4">
										{phase === "running" ? (
											<LoaderCircle aria-hidden className="h-3.5 w-3.5 animate-spin text-white/40" />
										) : (
											<>
												<Check aria-hidden className="h-3.5 w-3.5 text-accent" strokeWidth={2.5} />
												<span className="text-white/55">{s.out}</span>
											</>
										)}
									</div>
								</>
							)}
						</div>
					)
				})}
			</div>
		</div>
	)
}

/* ------------------------------------------------------------------ */
/* Section                                                             */
/* ------------------------------------------------------------------ */

function ReplayWindow({ active }: { active: boolean }) {
	const t = useTicker(LAST, 1100, active, 4)
	const replayedTools = run.filter((s, i) => s.kind === "tool" && phaseOf(i, t) === "done").length

	return (
		<div className="overflow-hidden rounded-2xl border border-white/10 bg-[#16161a] text-left text-white shadow-[0_24px_80px_-24px_rgba(0,0,0,0.6)]">
			<div className="grid md:grid-cols-2">
				<RecordedPane t={t} />
				<ReplayPane t={t} />
			</div>

			<div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/10 px-5 py-3 text-xs">
				{artifacts.map((a) => {
					const done = phaseOf(a.step, t) === "done"
					return (
						<span key={a.name} className="flex items-center gap-2 font-mono">
							<span className="text-white/70">{a.name}</span>
							<span className="text-white/40">{a.hash}</span>
							<span className="text-white/30">=</span>
							<span className={`transition-colors duration-500 ${done ? "text-white/70" : "text-white/20"}`}>
								{done ? a.hash : "······"}
							</span>
							{done && <Check aria-hidden className="step-in h-3.5 w-3.5 text-accent" strokeWidth={2.5} />}
						</span>
					)
				})}
				<span className="ml-auto flex items-center gap-4 text-white/50">
					<span className="tabular-nums">
						{replayedTools}/{toolCount} tool calls replayed
					</span>
					<span className="flex items-center gap-1.5">
						<span className="h-1.5 w-1.5 rounded-full bg-accent" />0 model calls
					</span>
				</span>
			</div>
		</div>
	)
}

export function ReplaySection() {
	const [ref, inView] = useInView<HTMLDivElement>()
	return (
		<section id="replay" className="dark-dots relative bg-[#111113] text-white">
			<div className="mx-auto w-full max-w-[1600px] px-6 py-24 sm:py-32 lg:px-10">
				<p className="text-center font-mono text-xs uppercase tracking-[0.2em] text-white/70">[ tool call replays ]</p>
				<h2 className="mx-auto mt-6 max-w-5xl text-center text-4xl font-medium tracking-tight sm:text-6xl">
					Replay the run on any machine<span className="text-accent">.</span>
				</h2>
				<p className="mx-auto mt-6 max-w-3xl text-center text-lg leading-relaxed text-[#9a9aa3]">
					Every tool call is saved with its exact input and result. Replay them in a fresh sandbox or on another
					machine and get the same files and actions, without calling the model again.
				</p>

				<div ref={ref} className="mx-auto mt-16 max-w-6xl sm:mt-20">
					<ReplayWindow active={inView} />
				</div>
			</div>
		</section>
	)
}
