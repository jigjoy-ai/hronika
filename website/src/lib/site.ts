const defaultDocsUrl =
	process.env.NODE_ENV === "production" ? "https://docs.hronika.io/docs" : "http://localhost:4001/docs"

export const docsUrl = process.env.NEXT_PUBLIC_DOCS_URL ?? defaultDocsUrl
export const githubUrl = "https://github.com/jigjoy-ai/hronika"
