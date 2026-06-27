import { useLoaderData } from "react-router";
import { prisma } from "~/lib/db.server";
import "~/styling/Shop.css";

export function meta() {
	return [
		{ title: "POD Store" },
		{ name: "description", content: "Premium Print-on-Demand Products" },
	];
}

export async function loader() {
	return {
		products: await prisma.product.findMany(),
	};
}

export default function Products() {
	const { products } = useLoaderData<typeof loader>();

	return (
		<div className="products-page">
			<div className="hero">
				<h1>Print-on-Demand Store</h1>
				<p>
					Discover unique designs and premium quality products.
				</p>
			</div>

			<div className="products-grid">
				{products.map((product) => (
					<div className="product-card" key={product.id}>
						<div className="product-image">
							<img
								src={
									product.imageUrl ||
									"https://placehold.co/600x600"
								}
								alt={product.name}
							/>
						</div>

						<div className="product-content">
							<h2>{product.name}</h2>

							<p className="product-description">
								{product.description ||
									"Premium quality product crafted for everyday use."}
							</p>

							<div className="product-footer">
								<span className="price">
									₹{product.price}
								</span>

								<button className="buy-btn">
									View Product
								</button>
							</div>
						</div>
					</div>
				))}
			</div>
		</div>
	);
}