import "../styling/Banner.css";

export default function Banner() {
	return (
		<main className="banner">

			<div className="banner-text">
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

			<div className="banner-image">
				<img src="../../public/images/BannerImg.jpg" alt="" />
			</div>
		</main>
	);
}