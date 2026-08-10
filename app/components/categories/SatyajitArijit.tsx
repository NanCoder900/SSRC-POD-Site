import "~/styling/categories/SatyajitArijit.css";
import { useScrollReveal } from "~/hooks/useScrollReveal";
export default function SatyajitArijit() {
	const ref = useScrollReveal<HTMLElement>()
	return (
		<section ref={ref} className="category satyajit-arijit">
			<h1>সত্যজিৎ ও অরিজিৎ</h1>
			<h2>SATYAJIT & ARIJIT</h2>

			<p>From timeless cinematic frames to soul-stirring melodies. <br /> Celebrate the artistic legends who gave Bengali pop culture its voice and vision.
			<button>Explore more</button></p>

			<div className="products">
	
				<div className="product"></div>
				<div className="product"></div>
				<div className="product"></div>
			</div>
		</section>
	)
}
