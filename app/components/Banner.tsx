import { Scale } from "lucide-react";
import "../styling/Banner.css";
import { useEffect, useState } from "react";

export default function Banner() {
	const [scrollY, setScrollY] = useState(0);

	useEffect(() => {
		const handleScroll = () => setScrollY(window.scrollY);

		window.addEventListener("scroll", handleScroll, {
			passive: true,
		});

		return () => window.removeEventListener("scroll", handleScroll);
	}, []);
	return (
		<main className="banner">
			<div
				className="bengali-text"
				style={{
					// transform: `translate(calc(-50% + ${scrollY * 0.25}px), -50%)`
					transform: `translate(-50%, -50%) scale(${100 + scrollY * 0.1})`
				}}
			>
				{/* বাংলা */}জ্ঞ
			</div>


			<div className="banner-text">
				<span className="banner-badge">
					New collection — Puja 2026
				</span>
				<h1 className="banner-title">
					Wear your <span className="roots-txt">roots</span>,<br />
					wear your <span className="pride-txt">pride</span>.
				</h1>
				<p className="banner-description">
					Premium apparel celebrating Bengali culture, art & language — custom printed, just for you.
				</p>
				<div className="banner-actions">
					<button className="btn-primary">
						Shop Now
					</button>
					<button className="btn-secondary">
						How it works
					</button>
				</div>
			</div>
		</main>
	);
}