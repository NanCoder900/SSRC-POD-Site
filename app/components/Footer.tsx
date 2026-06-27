import "~/styling/Footer.css"
export default function Footer() {
	return (
		<footer className="footer">
			<div className="footer-top">
				<div>
					<h4>SHOP</h4>
					<a href="#">T-Shirts</a>
					<a href="#">Hoodies</a>
					<a href="#">Mugs</a>
					<a href="#">Posters</a>
					<a href="#">Accessories</a>
				</div>

				<div>
					<h4>CUSTOMER SUPPORT</h4>
					<a href="#">Contact Us</a>
					<a href="#">Track Order</a>
					<a href="#">Shipping Policy</a>
					<a href="#">Returns & Refunds</a>
					<a href="#">FAQ</a>
				</div>

				<div>
					<h4>ABOUT US</h4>
					<p>
						Premium print-on-demand merchandise designed for
						creators and communities.
					</p>
				</div>

				<div>
					<div className="footer-feature">
						<h3>100% Secure Payments</h3>
						<p>Protected transactions through trusted gateways.</p>
					</div>

					<div className="footer-feature">
						<h3>Easy Returns</h3>
						<p>Hassle-free replacement for damaged products.</p>
					</div>
				</div>
			</div>

			<div className="footer-searches">
				<h4>POPULAR PRODUCTS</h4>

				<p>
					Anime T-Shirts | Oversized Tees | Hoodies | Coffee Mugs |
					Phone Cases | Posters | Stickers | Tote Bags | Gaming
					Merch | Custom Apparel | Graphic Tees | Printed Hoodies
				</p>
			</div>

			<div className="footer-bottom">
				© 2026 BanglaPrint . Designed for all Bengalis with ❤️.
			</div>
		</footer>
	)
}