import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { digests, getDigest } from "@/lib/digests"

const productHuntUrl = "https://www.producthunt.com/products/hronika?launch=hronika"
const mementoUrl = "https://x.com/Mijuraaa/status/2131121347266789566"

export function generateStaticParams() {
	return digests.map((digest) => ({ slug: digest.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
	const { slug } = await params
	const digest = getDigest(slug)
	if (!digest) return {}
	return {
		title: `${digest.title} | ${digest.date}`,
		description: digest.summary,
		openGraph: {
			title: `${digest.title} | ${digest.date}`,
			description: digest.summary,
			url: `/digest/${digest.slug}`,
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

export default async function DigestPage({ params }: { params: Promise<{ slug: string }> }) {
	const { slug } = await params
	const digest = getDigest(slug)
	if (!digest || digest.slug !== "hronika-inception") notFound()

	return (
		<>
			<Header />
			<main className="relative flex flex-1 flex-col">
				<div aria-hidden className="grid-bg pointer-events-none absolute inset-0" />
				<article className="relative mx-auto w-full max-w-6xl px-6 pb-24 pt-16 sm:pt-24">
					<Link
						href="/digest"
						className="font-mono text-xs uppercase tracking-[0.18em] text-muted transition-colors hover:text-foreground"
					>
						Weekly digest
					</Link>
					<h1 className="mt-8 max-w-4xl text-5xl font-medium leading-[1.05] tracking-tight sm:text-6xl">
						{digest.title}
						<span className="text-accent">.</span>
					</h1>
					<p className="mt-4 font-mono text-xs uppercase tracking-[0.18em] text-muted">{digest.date}</p>

					<section className="mt-16 max-w-3xl">
						<h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Product Hunt launch</h2>
						<p className="mt-4 text-lg leading-relaxed">
							We launched Hronika, version control for AI agents. We&apos;re live on{" "}
							<a href={productHuntUrl} className="text-accent underline" target="_blank" rel="noopener noreferrer">
								Product Hunt
							</a>{" "}
							today.
						</p>
					</section>

					<section className="mt-14 max-w-3xl">
						<h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent">What&apos;s implemented</h2>
						<ul className="mt-4 space-y-3">
							<Item>TypeScript and Go SDKs save each step: the inference request, the tool call, and both results.</Item>
							<Item>
								Undo returns to an earlier checkpoint, using the{" "}
								<a href={mementoUrl} className="text-accent underline" target="_blank" rel="noopener noreferrer">
									Memento design pattern
								</a>
								.
							</Item>
						</ul>
					</section>

					<section className="mt-14 max-w-3xl">
						<h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent">What&apos;s coming next</h2>
						<ul className="mt-4 space-y-3">
							<Item>Tags and a message on checkpoints, so you can find a step in history.</Item>
							<Item>Hronika MCP, so the agent can undo and save checkpoints without you doing it by hand.</Item>
						</ul>
					</section>

					<p className="mt-14 max-w-3xl text-lg leading-relaxed">
						Next, we&apos;re improving Hronika from early feedback and preparing for the DevHunt launch.
					</p>
					<p className="mt-6 text-lg font-medium">See you next Friday.</p>
				</article>
			</main>
			<Footer />
		</>
	)
}
