import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { digests, getDigest } from "@/lib/digests"
import { HronikaInception } from "@/components/digests/hronika-inception"
import { NewDesignPatterns } from "@/components/digests/new-design-patterns"
import { ZeroProgress } from "@/components/digests/zero-progress"

const bodies: Record<string, () => React.ReactNode> = {
	"new-design-patterns": NewDesignPatterns,
	"zero-progress": ZeroProgress,
	"hronika-inception": HronikaInception,
}

export function generateStaticParams() {
	return digests.map((digest) => ({ slug: digest.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
	const { slug } = await params
	const digest = getDigest(slug)
	if (!digest) return {}
	const title = `${digest.title}.`
	const images = digest.image ? [{ url: digest.image, width: 1200, height: 630, alt: title }] : undefined
	return {
		title: `${title} — hronika`,
		description: digest.summary,
		openGraph: {
			title,
			description: digest.summary,
			url: `/digest/${digest.slug}`,
			images,
		},
		twitter: {
			card: "summary_large_image",
			title,
			description: digest.summary,
			images: digest.image ? [digest.image] : undefined,
		},
	}
}

export default async function DigestPage({ params }: { params: Promise<{ slug: string }> }) {
	const { slug } = await params
	const digest = getDigest(slug)
	const Body = bodies[slug]
	if (!digest || !Body) notFound()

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

					<Body />
				</article>
			</main>
			<Footer />
		</>
	)
}
