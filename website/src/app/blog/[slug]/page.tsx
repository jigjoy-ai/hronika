import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { AgentLoopDiagram } from "@/components/agent-loop-diagram"
import { StateLayersDiagram } from "@/components/state-layers-diagram"
import { MementoDiagram } from "@/components/memento-diagram"
import { getPost, posts } from "@/lib/posts"

export function generateStaticParams() {
	return posts.map((post) => ({ slug: post.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
	const { slug } = await params
	const post = getPost(slug)
	if (!post) return {}
	return {
		title: `${post.title} — hronika`,
		description: post.summary,
		openGraph: {
			title: post.title,
			description: post.summary,
			url: `/blog/${post.slug}`,
			images: [
				{
					url: "/blog/state-recovery-in-ai-agents/thumbnail-og.png",
					width: 1200,
					height: 630,
					alt: post.title,
				},
			],
		},
		twitter: {
			card: "summary_large_image",
			title: post.title,
			description: post.summary,
			images: ["/blog/state-recovery-in-ai-agents/thumbnail-og.png"],
		},
	}
}

function Item({ children }: { children: React.ReactNode }) {
	return (
		<li className="flex gap-3 text-lg leading-relaxed">
			<span aria-hidden className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
			<span>{children}</span>
		</li>
	)
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
	const { slug } = await params
	const post = getPost(slug)
	if (!post || post.slug !== "state-recovery-in-ai-agents") notFound()

	return (
		<>
			<Header />
			<main className="relative flex flex-1 flex-col">
				<div aria-hidden className="grid-bg pointer-events-none absolute inset-0" />
				<article className="relative mx-auto w-full max-w-6xl px-6 pb-24 pt-16 sm:pt-24">
					<Link
						href="/blog"
						className="font-mono text-xs uppercase tracking-[0.18em] text-muted transition-colors hover:text-foreground"
					>
						Blog
					</Link>
					<h1 className="mt-8 max-w-4xl text-5xl font-medium leading-[1.05] tracking-tight sm:text-6xl">
						{post.title}
						<span className="text-accent">.</span>
					</h1>
					<p className="mt-4 font-mono text-xs uppercase tracking-[0.18em] text-muted">{post.date}</p>

					<div className="mt-16 max-w-3xl space-y-6 text-lg leading-relaxed">
						<p>
							When building AI agents, sooner or later we face the problem of recovering state. An agent can go in the
							wrong direction after a bad tool result, pollute its context, modify files in a way we didn&apos;t expect,
							or simply run out of context.
						</p>
						<p>What we want in these situations is to go back to a point where things were still working.</p>
						<p>
							But what belongs to the agent state? It can be the state of the filesystem, the state of the agent loop,
							the browser state, or even the shared context between multiple agents working on the same task.
						</p>
					</div>
					<StateLayersDiagram />
					<p className="max-w-3xl text-lg leading-relaxed">
						With Hronika, we decided to start with the agent loop.
					</p>

					<section className="mt-14 max-w-3xl">
						<h2 className="text-2xl font-medium tracking-tight">Agent loop checkpoints</h2>
						<div className="mt-4 space-y-6 text-lg leading-relaxed">
							<p>
								While modeling the agent loop, I identified two important checkpoints: inference requests and tool calls.
							</p>
							<p>
								Through inference, the agent makes decisions about how to approach a problem. Through tool calls, it
								interacts with its environment. The results of these interactions become part of the context for the next
								inference.
							</p>
						</div>
						<AgentLoopDiagram />
						<div className="space-y-6 text-lg leading-relaxed">
							<p>Almost everything that happens during the agent&apos;s execution happens around these two checkpoints.</p>
							<p>By persisting them, along with their results, we open up a few interesting possibilities:</p>
						</div>
						<ul className="mt-6 space-y-3">
							<Item>Persist the agent&apos;s context and continue execution later, even on another machine.</Item>
							<Item>Replay a tool call without making another inference request.</Item>
							<Item>Recover the context when it becomes messy, too long, or something unexpected happens.</Item>
						</ul>
						<p className="mt-6 text-lg leading-relaxed">
							For example, if an agent goes in the wrong direction because of a bad tool result, we can step back to the
							checkpoint before it happened instead of starting everything from scratch.
						</p>
					</section>

					<section className="mt-14 max-w-3xl">
						<h2 className="text-xl font-medium tracking-tight">Memento</h2>
						<p className="mt-3 max-w-2xl text-base leading-relaxed">
							Hronika uses the Memento design pattern. By recovering the loop from a loop checkpoint, we can go back and
							forth like undo and redo, and continue execution from a checkpoint.
						</p>
						<MementoDiagram />
					</section>

					<section className="mt-14 max-w-3xl">
						<h2 className="text-2xl font-medium tracking-tight">What&apos;s next?</h2>
						<div className="mt-4 space-y-6 text-lg leading-relaxed">
							<p>
								The agent loop is just a starting point. Recovering the context doesn&apos;t necessarily recover the
								changes an agent made in its environment.
							</p>
							<p>
								What I find particularly interesting is giving developers, and eventually agents themselves, the ability
								to decide what state is worth persisting and how to recover it.
							</p>
							<p>This is the direction we are exploring with Hronika — version control for AI agents.</p>
						</div>
					</section>
				</article>
			</main>
			<Footer />
		</>
	)
}
