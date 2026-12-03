import { Layers, Repeat, Route, type LucideIcon } from "lucide-react"

const problems: { icon: LucideIcon; title: string; body: string }[] = [
	{
		icon: Layers,
		title: "Context gets polluted",
		body: "Failed tool calls, wrong answers and dead ends stay in the context. Every next call reasons over them, and pays for them.",
	},
	{
		icon: Route,
		title: "No way back on track",
		body: "When an agent drifts, the only fix is to start over, throwing away every good step it already took.",
	},
	{
		icon: Repeat,
		title: "Replays repeat side effects",
		body: "Running the loop again calls every tool again: the same emails, the same writes, the same slow and paid APIs.",
	},
]

export function ProblemSection() {
	return (
		<section id="problem" className="dark-dots relative bg-[#111113] text-white">
			<div className="mx-auto w-full max-w-[1600px] px-6 py-24 sm:py-32 lg:px-10">
				<p className="text-center font-mono text-xs uppercase tracking-[0.2em] text-white/70">
					[ the problem ]
				</p>
				<h2 className="mx-auto mt-6 max-w-3xl text-center text-4xl font-medium leading-[1.1] tracking-tight sm:text-6xl">
					One bad step pollutes every step that follows<span className="text-accent">.</span>
				</h2>

				<div className="mt-16 grid border border-white/10 sm:mt-20 md:grid-cols-3">
					{problems.map(({ icon: Icon, title, body }, i) => (
						<div
							key={title}
							className={`flex flex-col bg-[#141416] p-8 sm:p-10 ${
								i > 0 ? "border-t border-white/10 md:border-l md:border-t-0" : ""
							}`}
						>
							<span className="flex h-10 w-10 items-center justify-center bg-accent">
								<Icon aria-hidden className="h-5 w-5 text-white" strokeWidth={2} />
							</span>
							<h3 className="mt-16 text-xl font-medium sm:mt-24">{title}</h3>
							<p className="mt-4 max-w-sm leading-relaxed text-[#9a9aa3]">{body}</p>
						</div>
					))}
				</div>
			</div>
		</section>
	)
}
