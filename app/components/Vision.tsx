import { useEffect, useRef, useState } from "react"
import "../styling/Vision.css"

export default function Vision() {
	const ref = useRef<HTMLElement>(null)
	const [visible, setVisible] = useState(false)

	useEffect(() => {
		const el = ref.current
		if (!el) return
		const io = new IntersectionObserver(
			([entry]) => {
				if (entry.isIntersecting) {
					setVisible(true)
					io.disconnect()
				}
			},
			{ threshold: 0.2 }
		)
		io.observe(el)
		return () => io.disconnect()
	}, [])

	return (
		<section ref={ref} className={`vision-cont${visible ? " is-visible" : ""}`}>
			<div className="vision-glow" aria-hidden="true" />
			<div className="vision-grain" aria-hidden="true" />

			<div className="vision-inner">
				<span className="vision-eyebrow">আমাদের বিশ্বাস — Our Belief</span>

				<h1 className="vision-title">
					<span className="vision-title-line">Bengal,</span>
					<span className="vision-title-line vision-title-accent">worn with pride.</span>
				</h1>

				<div className="vision-rule" aria-hidden="true" />

				<p className="vision-body">
					At ভদ্রলোক, we exist to make Bengali culture wearable — not as
					nostalgia for the past, but as pride for the present.
				</p>

				<p className="vision-body">
					Every piece we create carries a story, an emotion, and a sense of
					belonging, transforming Bengal's memories, literature, and soul into
					timeless everyday wear.
				</p>

				<p className="vision-body">
					We believe culture survives when it is lived, not just remembered.
					Through thoughtful design, we want every Bengali, wherever life
					takes them, to carry their roots with quiet pride.
				</p>

				<p className="vision-body">Let Bengal speak, without saying a word.</p>
			</div>
		</section>
	)
}