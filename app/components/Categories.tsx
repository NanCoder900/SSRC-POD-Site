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

function CategoryCard({ cat, index }: { cat: VyCategory; index: number }) {
	const bg = FALLBACK_COLORS[index % FALLBACK_COLORS.length];
	const initials = cat.name.slice(0, 2).toUpperCase();

	return (
		<Link
			to={`/shop?category=${cat.id}`}
			className="relative rounded-lg overflow-hidden aspect-square group"
			style={{ textDecoration: "none" }}
		>
			{/* background: real image or colour swatch */}
			<div
				className="w-full h-full flex items-center justify-center
          transition-transform duration-500 group-hover:scale-105"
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
					<span className="text-6xl font-bold opacity-20 select-none text-white">
						{initials}
					</span>
				)}
			</div>

			{/* gradient overlay */}
			<div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/10 to-transparent" />

			{/* label */}
			<div className="absolute bottom-0 left-0 right-0 p-4 text-white">
				<p className="text-[11px] font-bold tracking-[0.12em] uppercase leading-tight">
					{cat.name}
				</p>
				{cat.description && (
					<p className="text-[10px] opacity-60 mt-0.5 tracking-wide line-clamp-1">
						{cat.description}
					</p>
				)}
				<AddonBadgeRow addons={getCategoryAddons(cat as VyCategoryWithAddons)} />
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
		<section className="px-8 py-12" id="Categories">
			<p className="text-l tracking-[0.25em] uppercase mb-6">
				Shop by collection
			</p>
			<div className="grid grid-cols-3 gap-2">
				{categories.map((cat, i) => (
					<CategoryCard key={cat.id} cat={cat} index={i} />
				))}
			</div>
		</section>
	);
}