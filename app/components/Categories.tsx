type Category = {
	id: number
	label: string
	sub: string
	bg: string
	emoji: string
	light?: boolean
}

const categories: Category[] = [
	{ id: 1, label: "Best Seller", sub: "Top picks", bg: "#e63946", emoji: "👕" },
	{ id: 2, label: "Sandesh Collection", sub: "Sweet nostalgia", bg: "#1d1d1d", emoji: "🎨" },
	{ id: 3, label: "Bangalir Emotion", sub: "Feel it", bg: "#f4a261", emoji: "❤️" },
	{ id: 4, label: "Banglar Bhoot", sub: "Folklore series", bg: "#2d2d2d", emoji: "👻" },
	{ id: 5, label: "Satyajit Ray", sub: "Cinema tribute", bg: "#264653", emoji: "🎬" },
	{ id: 6, label: "Classics × Calcutta", sub: "City love", bg: "#8b1a1a", emoji: "🏙️" },
	{ id: 7, label: "Verified Collections", sub: "Staff picks", bg: "#1a1a2e", emoji: "✓" },
	{ id: 8, label: "Premium Oversized", sub: "Drop fit", bg: "#2b2d42", emoji: "🧥" },
	{ id: 9, label: "Mask of Bengal", sub: "Durga Puja special", bg: "#c9184a", emoji: "🪬" },
	{ id: 10, label: "Bর্ণমালা", sub: "Bengali script", bg: "#344e41", emoji: "আ" },
	{ id: 11, label: "Jorasanko", sub: "Tagore tribute", bg: "#3d2b1f", emoji: "✍️" },
	{ id: 12, label: "Tote & More", sub: "Accessories", bg: "#ececec", emoji: "👜", light: true },
];

function CategoryCard({ item }: { item: Category }) {
	return (
		<div className="relative rounded-lg overflow-hidden cursor-pointer aspect-square group">
			<div
				className="w-full h-full flex items-center justify-center
          transition-transform duration-500 group-hover:scale-105"
				style={{ background: item.bg }}
			>
				<span className="text-6xl opacity-30 select-none">{item.emoji}</span>
			</div>

			{/* gradient overlay */}
			<div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/10 to-transparent" />

			{/* label */}
			<div className={`absolute bottom-0 left-0 right-0 p-4 ${item.light ? "text-black" : "text-white"}`}>
				<p className="text-[11px] font-bold tracking-[0.12em] uppercase leading-tight">
					{item.label}
				</p>
				<p className="text-[10px] opacity-60 mt-0.5 tracking-wide">
					{item.sub}
				</p>
			</div>
		</div>
	);
}

export default function Categories() {
	return (
		<section className="px-8 py-12" id="Categories">
			<p className="text-l tracking-[0.25em] uppercase mb-6">
				Shop by collection
			</p>
			<div className="grid grid-cols-3 gap-2">
				{categories.map((cat) => (
					<CategoryCard key={cat.id} item={cat} />
				))}
			</div>
		</section>
	);
}