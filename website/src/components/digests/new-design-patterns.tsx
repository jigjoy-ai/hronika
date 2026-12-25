const linkProps = {
	className: "text-accent underline",
	target: "_blank",
	rel: "noopener noreferrer",
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
	return (
		<section className="mt-14 max-w-3xl">
			<h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent">{title}</h2>
			<div className="mt-4 space-y-6 text-lg leading-relaxed">{children}</div>
		</section>
	)
}

function Item({ children }: { children: React.ReactNode }) {
	return (
		<li className="flex gap-3">
			<span aria-hidden className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
			<span>{children}</span>
		</li>
	)
}

export function NewDesignPatterns() {
	return (
		<>
			<Section title="Community">
				<p>
					This week, we held a discussion on our{" "}
					<a href="https://discord.com/invite/xuH9DwWQqx" {...linkProps}>
						Discord
					</a>{" "}
					about the{" "}
					<a href="https://github.com/jigjoy-ai/ai-patterns/issues/94" {...linkProps}>
						Rule of Two
					</a>{" "}
					security pattern.
				</p>
				<p>
					Azeem, the community member who proposed it, will contribute it to the newly created Security section on{" "}
					<a href="https://www.aipatterns.io/" {...linkProps}>
						aipatterns.io
					</a>
					.
				</p>
			</Section>

			<Section title="Patterns">
				<p>Our collection is richer by two design patterns.</p>
				<ul className="space-y-3">
					<Item>
						<a href="https://www.aipatterns.io/design-patterns/gearbox" {...linkProps}>
							Gearbox
						</a>{" "}
						— An operational design pattern that unlocks advanced loop engineering by allowing agents to switch between
						manual, autonomous, and conditional execution.
					</Item>
					<Item>
						<a href="https://www.aipatterns.io/design-patterns/skills-over-mcp" {...linkProps}>
							Skills Over MCP
						</a>{" "}
						— An integration pattern that enables agents to dynamically discover and load skills at runtime,
						independently of the local filesystem.
					</Item>
				</ul>
			</Section>

			<Section title="Vision">
				<p>We’re still in the early stages of an emerging market for agent harnesses.</p>
				<p>
					Vibe coding continues to create chaos. We believe the winners will be those who take a different approach and
					invest in well-designed abstractions, modularity, and stability, giving AI agents the foundation they need to
					shine.
				</p>
				<p>That’s why we continue to bet on Domain-Driven Design and reading code.</p>
				<p>
					This is the direction we’re pursuing with{" "}
					<a href="https://www.mozaik.network/" {...linkProps}>
						Mozaik
					</a>{" "}
					and our Pattern Language for AI Agents community.
				</p>
				<p>We summarized our thinking in two articles this week.</p>
				<ul className="space-y-3">
					<Item>
						<a href="https://www.mozaik.network/blog/supple-harness-vs-anemic-harness" {...linkProps}>
							Supple Harness vs. Anemic Harness
						</a>
					</Item>
					<Item>
						<a href="https://www.mozaik.network/blog/business-to-agent-to-consumer" {...linkProps}>
							Business-to-Agent-to-Consumer
						</a>
					</Item>
				</ul>
				<p>
					We’ve also redesigned our{" "}
					<a href="https://www.mozaik.network/" {...linkProps}>
						landing page
					</a>{" "}
					to reflect this direction.
				</p>
				<p>
					See you next week,
					<br />
					Miodrag, Co-founder of JigJoy
				</p>
			</Section>
		</>
	)
}
