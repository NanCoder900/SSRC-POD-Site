import { useLoaderData } from "react-router";
import type { Route } from "./+types/home";
import { prisma } from "~/lib/db.server";

export async function loader() {
  return {
    products: await prisma.product.findMany(),
  };
}

export function meta({ }: Route.MetaArgs) {
  return [
    { title: "POD Store" },
    { name: "description", content: "Welcome to PodStore!" },
  ];
}

export default function Home() {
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
