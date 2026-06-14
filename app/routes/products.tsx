import { useLoaderData } from "react-router";
import { prisma } from "~/lib/db.server";


export function meta() {
	return [
		{ title: "POD Store" },
		{ name: "description", content: "Welcome to PodStore!" },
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
		<div>
			<h1>Products</h1>

			{products.map((product) => (
				<div key={product.id}>
					<h2>{product.name}</h2>
					<p>₹{product.price}</p>
				</div>
			))}
		</div>
	);
}