"use client"

import { ArrowRight, Check, Copy } from "lucide-react"
import { useState } from "react"
import { docsUrl } from "@/lib/site"

/* ------------------------------------------------------------------ */
/* Code samples, pre-tokenized for highlighting                         */
/* ------------------------------------------------------------------ */

type Tok = [text: string, cls?: string]
const kw = "text-[#a626a4]" // keywords
const fn = "text-[#4078f2]" // functions
const str = "text-[#50a14f]" // strings
const mute = "text-[#a0a1a7]" // punctuation / flags
const acc = "text-accent" // shell prompt / vars

const typescript: Tok[][] = [
	[["import", kw], [" { createHronika } "], ["from", kw], [" "], ['"hronika"', str]],
	[],
	[["const", kw], [" hronika = "], ["createHronika", fn], ["()"]],
	[["const", kw], [" { loopId } = "], ["await", kw], [" hronika."], ["init", fn], ["()"]],
	[],
	[["await", kw], [" hronika."], ["save", fn], ["({"]],
	[["  loopId,"]],
	[["  type: "], ['"inference_request"', str], [","]],
	[["  parameters: { model: "], ['"claude-opus-5-5"', str], [", messages },"]],
	[["})"]],
	[],
	[["await", kw], [" hronika."], ["undo", fn], ["(loopId)"], ["  // back one step", mute]],
]

const rest: Tok[][] = [
	[["curl", fn], [" -X POST ", mute], ["$HRONIKA_API", acc], ["/loops"]],
	[],
	[["curl", fn], [" -X POST ", mute], ["$HRONIKA_API", acc], ["/loops/"], ["$LOOP_ID", acc], ["/checkpoints \\"]],
	[["  -H ", mute], ['"Content-Type: application/json"', str], [" \\"]],
	[["  -d ", mute], ["'{", str]],
	[['    "type": "inference_request",', str]],
	[['    "parameters": { "model": "claude-opus-5-5", ... }', str]],
	[["  }'", str]],
	[],
	[["curl", fn], [" -X POST ", mute], ["$HRONIKA_API", acc], ["/loops/"], ["$LOOP_ID", acc], ["/undo"]],
]

const samples = { TypeScript: typescript, REST: rest } as const
type Lang = keyof typeof samples
const toText = (lines: Tok[][]) => lines.map((l) => l.map(([t]) => t).join("")).join("\n")

/* ------------------------------------------------------------------ */
/* Pieces                                                              */
/* ------------------------------------------------------------------ */

function useCopy() {
	const [copied, setCopied] = useState(false)
	const copy = (text: string) => {
		navigator.clipboard?.writeText(text).then(() => {
			setCopied(true)
			setTimeout(() => setCopied(false), 1500)
		})
	}
	return [copied, copy] as const
}

function CodeCard() {
	const [lang, setLang] = useState<Lang>("TypeScript")
	const [copied, copy] = useCopy()
	const lines = samples[lang]

	return (
		<div className="relative w-full max-w-[640px]">
			{/* paper stack behind the card */}
			<div aria-hidden className="absolute inset-0 translate-x-1.5 translate-y-2 rotate-[1.2deg] rounded-xl border border-line bg-white" />
			<div className="relative overflow-hidden rounded-xl border border-line bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04),0_20px_50px_-20px_rgba(0,0,0,0.18)]">
				<div className="flex items-center gap-1 border-b border-line px-3 py-2.5">
					{(Object.keys(samples) as Lang[]).map((l) => (
						<button
							key={l}
							type="button"
							onClick={() => setLang(l)}
							className={`rounded-md px-2.5 py-1 font-mono text-xs transition-colors ${
								l === lang ? "bg-accent/10 text-accent" : "text-muted hover:text-foreground"
							}`}
						>
							{l}
						</button>
					))}
					<button
						type="button"
						onClick={() => copy(toText(lines))}
						aria-label="Copy code"
						className="ml-auto flex h-7 w-7 items-center justify-center rounded-md text-muted transition-colors hover:bg-black/[0.04] hover:text-foreground"
					>
						{copied ? <Check className="h-3.5 w-3.5 text-accent" strokeWidth={2.5} /> : <Copy className="h-3.5 w-3.5" />}
					</button>
				</div>
				<pre className="overflow-x-auto py-4 font-mono text-[13px] leading-[1.75]">
					<code key={lang} className="step-in block">
						{lines.map((line, i) => (
							<div key={i} className="flex">
								<span className="w-11 shrink-0 select-none pr-4 text-right text-muted/50">{i + 1}</span>
								<span className="whitespace-pre pr-6 text-foreground">
									{line.map(([text, cls], j) => (
										<span key={j} className={cls}>
											{text}
										</span>
									))}
								</span>
							</div>
						))}
					</code>
				</pre>
			</div>
		</div>
	)
}

function InstallPill() {
	const [copied, copy] = useCopy()
	return (
		<button
			type="button"
			onClick={() => copy("npm install hronika")}
			className="group inline-flex items-center gap-3 rounded-lg border border-line bg-white px-3.5 py-2 font-mono text-sm shadow-sm shadow-black/[0.03] transition-colors hover:border-foreground/30"
		>
			<span className="text-accent">$</span>
			<span>npm install hronika</span>
			{copied ? (
				<Check aria-hidden className="h-3.5 w-3.5 text-accent" strokeWidth={2.5} />
			) : (
				<Copy aria-hidden className="h-3.5 w-3.5 text-muted group-hover:text-foreground" />
			)}
		</button>
	)
}

/* ------------------------------------------------------------------ */
/* Section                                                             */
/* ------------------------------------------------------------------ */

export function IntegrateSection() {
	return (
		<section id="get-started" className="relative bg-[#fafafa]">
			<div className="mx-auto w-full max-w-[1600px] px-6 py-24 sm:py-32 lg:px-10">
				<p className="text-center font-mono text-xs uppercase tracking-[0.2em] text-muted">[ get started ]</p>
				<h2 className="mx-auto mt-6 max-w-5xl text-center text-4xl font-medium leading-[1.1] tracking-tight sm:text-6xl">
					Add checkpoints to your agent.
					<br className="hidden sm:block" /> Set it up within minutes<span className="text-accent">.</span>
				</h2>
				<p className="mx-auto mt-6 max-w-2xl text-center text-lg leading-relaxed text-muted">
					Use the TypeScript SDK, or call the REST API from any language.
				</p>

				<div className="mt-16 grid overflow-hidden border border-line bg-white sm:mt-20 lg:grid-cols-2">
					{/* pitch + CTAs */}
					<div className="flex min-w-0 flex-col justify-center p-8 sm:p-12 lg:p-16">
						<p className="font-mono text-xs uppercase tracking-wider text-muted">[ build into your agent ]</p>
						<h3 className="mt-5 text-3xl font-medium tracking-tight sm:text-4xl">Checkpoint every step of the loop</h3>
						<p className="mt-5 max-w-md text-lg leading-relaxed text-muted">
							Save each inference and tool call, then undo, redo or replay it with TypeScript or REST.
						</p>
						<div className="mt-8">
							<InstallPill />
						</div>
						<div className="mt-10 flex flex-col items-start gap-4">
							<a
								href={`${docsUrl}/quickstart`}
								target="_blank"
								rel="noopener noreferrer"
								className="group inline-flex items-center gap-3 text-xl font-medium text-foreground"
							>
								Add checkpoints to your agents
								<ArrowRight
									aria-hidden
									className="h-5 w-5 transition-transform duration-300 ease-out group-hover:translate-x-1.5"
									strokeWidth={1.75}
								/>
							</a>
							<a
								href={`${docsUrl}/api-reference`}
								target="_blank"
								rel="noopener noreferrer"
								className="group inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-foreground"
							>
								or browse the API reference
								<ArrowRight
									aria-hidden
									className="h-3.5 w-3.5 transition-transform duration-300 ease-out group-hover:translate-x-1"
								/>
							</a>
						</div>
					</div>

					{/* code */}
					<div className="code-dots flex min-w-0 items-center justify-center border-t border-line bg-[#f6f6f7] p-6 sm:p-12 lg:border-l lg:border-t-0">
						<CodeCard />
					</div>
				</div>
			</div>
		</section>
	)
}
