// NavBar.tsx
import { useNavScroll } from "../hooks/useNavScroll"

export default function NavBar() {
	const visible = useNavScroll();

	return (
		<nav className={`
      fixed top-0 left-0 right-0 z-50 h-15
      bg-[#0d0d0d]/80 backdrop-blur-md
      border-b border-white/10
      transition-transform duration-300
      ${visible ? "translate-y-0" : "-translate-y-full"}
    `}>
			<div className="flex items-center justify-between px-7 h-full">

				<div className="text-white font-semibold text-sm tracking-wide">
					BanglaPrint
				</div>

				<ul className="hidden md:flex items-center gap-1">
					{["Shop", "Categories", "About", "Contact Us"].map((link) => (
						<li key={link}>
							<a href={`#${link.split(" ")[0]}`} className="text-white/60 hover:text-white text-sm px-4 py-2 rounded-full hover:bg-white/10 transition-colors">
								{link}
							</a>
						</li>
					))}
				</ul>

				<ul className="hidden md:flex items-center gap-1">
					{["search", "cart", "account"].map((icon) => (
						<li key={icon}>
							<button className="text-white/60 hover:text-white text-sm px-3 py-1.5 rounded-full hover:bg-white/10 transition-colors capitalize">
								{icon}
							</button>
						</li>
					))}
				</ul>

			</div>
		</nav>
	)
}