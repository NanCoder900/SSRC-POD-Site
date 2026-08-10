import "~/styling/categories/GenZGenzi.css";
import { useScrollReveal } from "~/hooks/useScrollReveal";
export default function GenZGenzi() {
	const ref = useScrollReveal<HTMLElement>();
	return (
		<section ref={ref} className="category genz-genzi">
			<div className="text-block">
				<h1>Gen-Z গেঞ্জি</h1>
				<h2>GEN-Z GENZI</h2>
				<p>Bengali roots meets high-street attitude. <br />Bold slang, modern fits, and fresh energy designed for the new generation.
				<button>Explore more</button>
				</p>
			</div>

				{/* <div className="products"> */}
					<div className="product"></div>
					<div className="product"></div>
					<div className="product"></div>
				{/* </div> */}
		</section>
	)
}
