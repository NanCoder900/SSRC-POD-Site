import "~/styling/categories/NostalgiaCulture.css";
import { useScrollReveal } from "~/hooks/useScrollReveal";
export default function NostalgiaCulture() {
	const ref = useScrollReveal<HTMLElement>();
	return (
		<section ref={ref} className="category nostalgia-culture">
			<h1>স্মৃতি ও সংস্কৃতি</h1>
			<h2>NOSTALGIA & CULTURE</h2>

			<div className="content-row">
				<p>Woven with memories of tramlines, tea stalls, and timeless literature. <br />
				A quiet tribute to the golden eras and rich heritage that shaped who we are.
				<button>Explore more</button></p>
					<div className="product"></div>
					<div className="product"></div>
					<div className="product"></div>
			</div>
		</section>
	)
}
