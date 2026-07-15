import { Link } from "react-router";
import type { VyCategory } from "@varyar/vy-ecom-core";
import { AddonBadgeRow } from "~/components/MarketplaceAddons";
import { getCategoryAddons, type VyCategoryWithAddons } from "~/lib/marketplace-fields";

// Fallback bg colors cycled when a category has no image
const FALLBACK_COLORS = [
	"#e63946", "#1d1d1d", "#f4a261", "#2d2d2d",
	"#264653", "#8b1a1a", "#1a1a2e", "#2b2d42",
	"#c9184a", "#344e41", "#3d2b1f", "#4a4e69",
];

// Every 5th tile becomes a large "feature" tile (2x2), same trick
// Samsung's shop-by-category and Amazon's storefront rails use to
// break up an otherwise flat, repetitive grid.
function isFeatureTile(index: number) {
	return index % 5 === 0;
}

function CategoryCard({ cat, index }: { cat: VyCategory; index: number }) {
	const bg = FALLBACK_COLORS[index % FALLBACK_COLORS.length];
	const initials = cat.name.slice(0, 2).toUpperCase();
	const feature = isFeatureTile(index);

	return (
		<Link
			to={`/shop?category=${cat.id}`}
			className={`group relative overflow-hidden rounded-2xl border border-white/8
				bg-[#111114] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]
				hover:-translate-y-1.5 hover:border-[#d8ad74]/40
				hover:shadow-[0_24px_60px_rgba(0,0,0,0.55)]
				${feature ? "col-span-2 row-span-2 aspect-square" : "aspect-square"}`}
			style={{ textDecoration: "none" }}
		>
			{/* count badge — floats top-right, Amazon-style */}
			<span
				className="absolute top-3 right-3 z-20 rounded-full px-3 py-1 text-[10px]
					font-bold tracking-wide text-[#1a1a1a] shadow-lg"
				style={{ background: "linear-gradient(135deg, #f0cd94, #d8ad74)" }}
			>
				Shop
			</span>

			{/* background: real image or colour swatch */}
			<div
				className="absolute inset-0 flex items-center justify-center
					transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]
					group-hover:scale-110"
				style={{ background: bg }}
			>
				{cat.image_url ? (
					<img
						src={cat.image_url}
						alt={cat.name}
						loading="lazy"
						className="w-full h-full object-cover"
					/>
				) : (
					<span
						className={`font-bold opacity-20 select-none text-white
							${feature ? "text-8xl" : "text-6xl"}`}
					>
						{initials}
					</span>
				)}
			</div>

			{/* permanent bottom scrim so text stays legible over any image */}
			<div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />

			{/* label */}
			<div className="absolute bottom-0 left-0 right-0 z-10 p-4">
				<p
					className={`font-extrabold uppercase tracking-[0.08em] text-white leading-tight
						${feature ? "text-xl" : "text-sm"}`}
				>
					{cat.name}
				</p>
				{cat.description && (
					<p
						className={`text-white/60 mt-1 tracking-wide line-clamp-2
							${feature ? "text-xs" : "text-[10px]"}`}
					>
						{cat.description}
					</p>
				)}
				<AddonBadgeRow addons={getCategoryAddons(cat as VyCategoryWithAddons)} />

				{/* shop-now arrow, slides in on hover */}
				<span className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold tracking-wide text-[#d8ad74]">
					Shop now
					<span className="inline-block transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1">
						&rarr;
					</span>
				</span>
			</div>
		</Link>
	);
}

interface CategoriesProps {
	categories: VyCategory[];
}

export default function Categories({ categories }: CategoriesProps) {
	if (!categories.length) return null;

	return (
		<section className="px-4 md:px-8 py-16 text-center bg-[#0a0a0b]" id="Categories">
			<span className="featured-eyebrow block">Curated For You</span>
			<h2 className="featured-heading mb-8">Shop by Collection</h2>
			<div
				className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4
					auto-rows-[minmax(140px,1fr)] gap-3 text-left max-w-6xl mx-auto"
				style={{ gridAutoFlow: "dense" }}
			>
				{categories.map((cat, i) => (
					<CategoryCard key={cat.id} cat={cat} index={i} />
				))}
			</div>
		</section>
	);
}