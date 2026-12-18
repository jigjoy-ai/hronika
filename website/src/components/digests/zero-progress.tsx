const legacyUrl = "https://www.aipatterns.io/blog/the-legacy-of-a-pattern-language"
const aiPatternsUrl = "https://www.aipatterns.io/"
const discordUrl = "https://discord.gg/xuH9DwWQqx"

const linkProps = {
	className: "text-accent underline",
	target: "_blank",
	rel: "noopener noreferrer",
}

export function ZeroProgress() {
	return (
		<div className="mt-16 max-w-3xl space-y-6 text-lg leading-relaxed">
			<p>Or did we?</p>
			<p>My co-founder and I went down a rabbit hole exploring the history of software architecture.</p>
			<p>
				We traced how a book about designing buildings and cities influenced generations of software engineers and how
				design patterns shaped industry standards.
			</p>
			<p>
				<a href={legacyUrl} {...linkProps}>
					The Legacy of A Pattern Language
				</a>
			</p>
			<p>That got us thinking.</p>
			<p className="font-medium">Who’s going to carry this legacy into the AI era?</p>
			<p>We decided to give it a shot.</p>
			<p>
				This week, we launched{" "}
				<a href={aiPatternsUrl} {...linkProps}>
					A Pattern Language for AI Agents
				</a>
				, a community of engineers discovering, debating, and documenting emerging design patterns for AI systems.
			</p>
			<p>Meanwhile, progress on Hronika, our infrastructure for agent harness state recovery, suffered.</p>
			<p>Next week, Hronika takes priority again, alongside growing this community.</p>
			<p className="font-medium">
				<a href={discordUrl} {...linkProps}>
					Join us on Discord and help shape the next generation of design patterns.
				</a>
			</p>
		</div>
	)
}
