import "~/styling/categories/BangaliBhab.css";
import {useScrollReveal} from "~/hooks/useScrollReveal";

export default function BangaliBhab() {
	const ref = useScrollReveal<HTMLElement>();
	return (
		<section ref={ref} className="category bangali-bhab">
			<h1>বাঙালি বাঙালি ভাব</h1>
			<h2>BANGALI BANGALI BHAB</h2>

			<div className="content-row">
				<p>Unapologetically classic, endlessly iconic. <br />Wear your everyday Bengali spirit on your sleeve with styles that feel like home.
				<button>Explore more</button>
				</p>
					<div className="product"></div>
					<div className="product"></div>
					<div className="product"></div>
			</div>
		</section>
	)
}
