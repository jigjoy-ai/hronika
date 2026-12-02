function requireEnv(name: string, value: string | undefined): string {
	if (!value) {
		throw new Error(`${name} is not set. Add it to .env.local (see .env.example) or to the Vercel project's environment variables.`)
	}
	return value
}

// NEXT_PUBLIC_* values must be read with the literal name so Next.js can inline them at build time.
export const docsUrl = requireEnv("NEXT_PUBLIC_DOCS_URL", process.env.NEXT_PUBLIC_DOCS_URL).replace(/\/$/, "")
export const githubUrl = "https://github.com/jigjoy-ai/hronika"
