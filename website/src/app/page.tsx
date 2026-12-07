import { Header } from "@/components/header"
import { CheckpointTimeline } from "@/components/checkpoint-timeline"
import { ProblemSection } from "@/components/problem-section"
import { HowItWorks } from "@/components/how-it-works"
import { ContextSection } from "@/components/context-section"
import { ReplaySection } from "@/components/replay-section"
import { IntegrateSection } from "@/components/integrate-section"
import { Footer } from "@/components/footer"
import { appUrl, docsUrl } from "@/lib/site"

export default function Home() {
	return (
		<>
			<Header />
			<main className="relative flex flex-1 flex-col overflow-hidden">
				<div aria-hidden className="grid-bg pointer-events-none absolute inset-0" />
				<section className="relative mx-auto flex w-full max-w-6xl flex-col items-center px-6 pb-24 pt-20 text-center sm:pt-28">
					<p className="mb-8 inline-flex cursor-default items-center gap-2 rounded-full border border-foreground bg-foreground px-3 py-1 font-mono text-xs uppercase tracking-wider text-white/80 shadow-sm shadow-black/10 transition-colors hover:text-white">
						<span className="h-1.5 w-1.5 rounded-full bg-accent" />
						version control for AI agents
					</p>

					<h1 className="max-w-4xl text-[2.6rem] font-medium leading-[1.05] tracking-tight sm:text-7xl">
						Undo for every step
						<br className="hidden sm:block" />{" "}
						your agent takes<span className="text-accent">.</span>
					</h1>

					<p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted sm:text-xl">
						Hronika saves every inference and tool call as a checkpoint. If your agent&apos;s context gets
						messy or too long, you can step back to an earlier checkpoint.
					</p>

					<div className="mt-10 flex flex-col items-center gap-3 sm:flex-row">
						<a
							href={appUrl}
							target="_blank"
							rel="noopener noreferrer"
							className="rounded-full bg-accent px-6 py-3 text-sm font-medium text-white shadow-sm shadow-accent/30 transition-colors hover:bg-[#e84a12]"
						>
							Start for free
						</a>
						<a
							href={docsUrl}
							target="_blank"
							rel="noopener noreferrer"
							className="rounded-full border border-line bg-white px-6 py-3 text-sm font-medium transition-colors hover:border-foreground"
						>
							Read the docs
						</a>
					</div>

					<a
						href="https://www.producthunt.com/products/hronika?embed=true&utm_source=badge-featured&utm_medium=badge&utm_campaign=badge-hronika"
						target="_blank"
						rel="noopener noreferrer"
						className="mt-8"
					>
						<img
							alt="Hronika - Version control for AI agents | Product Hunt"
							width={250}
							height={54}
							src="https://api.producthunt.com/widgets/embed-image/v1/featured.svg?post_id=1347295&theme=light&t=1796641172661"
						/>
					</a>

					<p className="mt-5 font-mono text-xs text-muted">
						Undo / redo for agent loops &nbsp;·&nbsp; Any model, any language
					</p>

					<div className="mt-16 flex w-full justify-center">
						<CheckpointTimeline />
					</div>
				</section>
				<ProblemSection />
				<HowItWorks />
				<ContextSection />
				<ReplaySection />
				<IntegrateSection />
			</main>
			<Footer />
		</>
	)
}
