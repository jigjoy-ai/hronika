export type Digest = {
	slug: string
	date: string
	title: string
	summary: string
}

export const digests: Digest[] = [
	{
		slug: "hronika-inception",
		date: "December 11",
		title: "Hronika Inception",
		summary:
			"Hronika launched on Product Hunt, with SDKs that save every step and undo back to an earlier checkpoint.",
	},
]

export function getDigest(slug: string) {
	return digests.find((digest) => digest.slug === slug)
}
