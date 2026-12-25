export type Digest = {
	slug: string
	date: string
	title: string
	summary: string
	image?: string
}

export const digests: Digest[] = [
	{
		slug: "new-design-patterns",
		date: "December 25",
		title: "New Design Patterns & Our Vision for Agent Harnesses",
		summary:
			"Gearbox and Skills Over MCP join the pattern collection, and why we continue to bet on Domain-Driven Design and reading code.",
		image: "/digest/new-design-patterns/thumbnail-og.png",
	},
	{
		slug: "zero-progress",
		date: "December 18",
		title: "We made zero progress this week",
		summary:
			"Or did we? We went down a rabbit hole on the history of software architecture and launched A Pattern Language for AI Agents.",
		image: "/digest/zero-progress/thumbnail-og.png",
	},
	{
		slug: "hronika-inception",
		date: "December 11",
		title: "Hronika Inception",
		summary: "Hronika launched on Product Hunt, with SDKs that save every step and undo back to an earlier checkpoint.",
	},
]

export function getDigest(slug: string) {
	return digests.find((digest) => digest.slug === slug)
}
