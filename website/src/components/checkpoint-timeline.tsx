"use client"

import { useState } from "react"

const checkpoints = [
	{ type: "inference request", detail: "What's the weather in San Francisco?" },
	{ type: "tool call", detail: "get_weather({ city: \"San Francisco\" })" },
	{ type: "tool call result", detail: "{ temp: 17, sky: \"foggy\" }" },
	{ type: "inference result", detail: "It's 17°C and foggy in San Francisco." },
]

export function CheckpointTimeline() {
	const [cursor, setCursor] = useState(checkpoints.length - 1)
	const current = checkpoints[cursor]

	return (
		<div className="w-full max-w-3xl rounded-2xl border border-line bg-white/90 p-5 text-left shadow-xl shadow-black/[0.04] backdrop-blur sm:p-6">
			<div className="-mx-5 -mt-5 flex items-center justify-between gap-4 rounded-t-[15px] bg-foreground px-5 py-3 sm:-mx-6 sm:-mt-6 sm:px-6">
				<span className="font-mono text-xs text-white/60">loop<span className="hidden sm:inline"> · 4 checkpoints</span></span>
				<div className="flex gap-2">
					<button
						type="button"
						onClick={() => setCursor((c) => Math.max(0, c - 1))}
						disabled={cursor === 0}
						className="whitespace-nowrap rounded-full border border-white/20 px-3 py-1 font-mono text-xs text-white transition-colors hover:border-white disabled:opacity-40 disabled:hover:border-white/20"
					>
						← undo
					</button>
					<button
						type="button"
						onClick={() => setCursor((c) => Math.min(checkpoints.length - 1, c + 1))}
						disabled={cursor === checkpoints.length - 1}
						className="whitespace-nowrap rounded-full border border-white/20 px-3 py-1 font-mono text-xs text-white transition-colors hover:border-white disabled:opacity-40 disabled:hover:border-white/20"
					>
						redo →
					</button>
				</div>
			</div>

			<ol className="relative mt-6 grid grid-cols-4">
				<span aria-hidden className="absolute left-[12.5%] right-[12.5%] top-[10px] h-[1.5px] bg-line" />
				<span
					aria-hidden
					className="absolute left-[12.5%] top-[10px] h-[1.5px] bg-accent transition-all duration-300"
					style={{ width: `${(cursor / (checkpoints.length - 1)) * 75}%` }}
				/>
				{checkpoints.map((cp, i) => {
					const active = i === cursor
					const past = i <= cursor
					return (
						<li key={cp.type} className="relative flex flex-col items-center">
							<button
								type="button"
								onClick={() => setCursor(i)}
								aria-label={`Go to ${cp.type}`}
								className="relative flex h-[21px] w-[21px] items-center justify-center"
							>
								{active && <span className="absolute inset-0 rounded-full bg-accent/20" />}
								<span
									className={`relative rounded-full border-[1.5px] transition-colors duration-300 ${
										active
											? "h-[13px] w-[13px] border-accent bg-accent"
											: past
												? "h-[10px] w-[10px] border-accent bg-white"
												: "h-[10px] w-[10px] border-line bg-white"
									}`}
								/>
							</button>
							<span
								className={`mt-3 px-1 text-center font-mono text-[10px] leading-tight sm:text-xs ${
									past ? "text-foreground" : "text-muted"
								}`}
							>
								{cp.type}
							</span>
						</li>
					)
				})}
			</ol>

			<div className="mt-6 rounded-xl bg-[#f6f6f7] px-4 py-3 font-mono text-xs sm:text-sm">
				<span className="text-muted">current → </span>
				<span className="text-accent">{current.type}</span>
				<span className="text-muted">: </span>
				<span>{current.detail}</span>
			</div>
		</div>
	)
}
