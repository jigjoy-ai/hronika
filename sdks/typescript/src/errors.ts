export class HronikaError extends Error {
	constructor(
		message: string,
		public readonly status: number,
		public readonly body?: unknown,
	) {
		super(message)
		this.name = "HronikaError"
	}
}
