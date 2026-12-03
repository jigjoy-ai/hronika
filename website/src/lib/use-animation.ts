import { useEffect, useRef, useState, useSyncExternalStore } from "react"

/** True once the element has scrolled into view. */
export function useInView<T extends Element>() {
	const ref = useRef<T>(null)
	const [inView, setInView] = useState(false)
	useEffect(() => {
		const el = ref.current
		if (!el) return
		const io = new IntersectionObserver(([e]) => e.isIntersecting && setInView(true), { threshold: 0.3 })
		io.observe(el)
		return () => io.disconnect()
	}, [])
	return [ref, inView] as const
}

const reducedQuery = "(prefers-reduced-motion: reduce)"

export function usePrefersReducedMotion() {
	return useSyncExternalStore(
		(onChange) => {
			const mq = window.matchMedia(reducedQuery)
			mq.addEventListener("change", onChange)
			return () => mq.removeEventListener("change", onChange)
		},
		() => window.matchMedia(reducedQuery).matches,
		() => false,
	)
}

/**
 * A looping step counter: 0, 1, … last, then holds for `hold` ticks and starts over.
 * Shows `last` when motion is reduced or before the section is visible.
 */
export function useTicker(last: number, ms: number, active: boolean, hold = 3) {
	const reduced = usePrefersReducedMotion()
	const running = active && !reduced
	const [i, setI] = useState(0)
	useEffect(() => {
		if (!running) return
		const id = setInterval(() => setI((n) => (n + 1) % (last + 1 + hold)), ms)
		return () => clearInterval(id)
	}, [running, last, ms, hold])
	return running ? Math.min(i, last) : last
}

/* ------------------------------------------------------------------ */
/* Shared bits                                                         */
/* ------------------------------------------------------------------ */

/** Tweens a number towards `target` (ease-out). Jumps straight there when motion is reduced. */
export function useCountUp(target: number, ms = 900) {
	const reduced = usePrefersReducedMotion()
	const [value, setValue] = useState(target)
	const from = useRef(target)
	useEffect(() => {
		const start = performance.now()
		const a = from.current
		let raf = 0
		const step = (now: number) => {
			const k = reduced ? 1 : Math.min(1, (now - start) / ms)
			const v = a + (target - a) * (1 - Math.pow(1 - k, 3))
			setValue(v)
			if (k < 1) raf = requestAnimationFrame(step)
			else from.current = target
		}
		raf = requestAnimationFrame(step)
		return () => cancelAnimationFrame(raf)
	}, [target, ms, reduced])
	return value
}
