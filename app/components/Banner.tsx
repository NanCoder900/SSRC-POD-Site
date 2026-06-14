// Banner.tsx
export default function Banner() {
	return (
		<main className="min-h-dvh w-full pt-15 bg-[#0d0d0d] flex flex-col items-center justify-center text-center px-6">
			<span className="text-xs text-white/50 tracking-widest uppercase mb-4 border-2 px-4 py-2 rounded-3xl">
				New collection — Puja 2026 {/* should be custom */}
			</span>
			<h1 className="text-4xl md:text-6xl font-bold text-white leading-tight max-w-3xl mb-4">
				Wear your roots,<br />wear your pride.
			</h1>

			<p className="text-white/55 text-sm md:text-base max-w-md leading-relaxed mb-8">
				Premium apparel celebrating Bengali culture, art & language — custom printed, just for you.
			</p>

			<div className="flex items-center gap-3">
				<button className="bg-white text-black text-sm font-medium px-6 py-3 rounded-full hover:bg-white/90 transition-colors cursor-pointer">
					Shop Now
				</button>
				<button className="text-white/70 text-sm border border-white/20 px-6 py-3 rounded-full hover:text-white hover:border-white/40 transition-colors cursor-pointer">
					How it works
				</button>
			</div>

		</main>
	)
}