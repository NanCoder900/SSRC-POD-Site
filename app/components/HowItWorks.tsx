// components/HowItWorks.tsx
import { Fragment } from "react"

type Step = {
	icon: string
	title: string
	desc: string
}

const steps: Step[] = [
	{
		icon: "🎨",
		title: "Pick a design",
		desc: "Browse Bengali-inspired collections — Durga Puja, Tagore, city art & more.",
	},
	{
		icon: "✏️",
		title: "Customize it",
		desc: "Choose size, colour and add your own Bengali text or artwork.",
	},
	{
		icon: "🛒",
		title: "Add to cart",
		desc: "Review your order, apply discount codes and proceed to checkout.",
	},
	{
		icon: "📦",
		title: "We deliver",
		desc: "Premium print, shipped across India in 5–7 days. Easy returns guaranteed.",
	},
]

export default function HowItWorks() {
	return (
		<section className="bg-[#0d0d0d] px-6 py-20">
			<h2
				className="text-white text-3xl font-bold text-center mb-2"
				style={{ fontFamily: "Georgia, serif" }}
			>
				How it works
			</h2>
			<p className="text-white/35 text-sm text-center mb-14">
				Four steps to wear your culture
			</p>

			<div className="relative max-w-3xl mx-auto">

				<div className="absolute top-7 left-[calc(12.5%+28px)] right-[calc(12.5%+28px)] h-px
          bg-[repeating-linear-gradient(90deg,rgba(255,255,255,0.15)_0px,rgba(255,255,255,0.15)_6px,transparent_6px,transparent_12px)]
          hidden sm:block z-0"
				/>

				<div className="flex flex-col sm:grid sm:grid-cols-4 gap-15 sm:gap-4 relative z-10">
					{steps.map((step, i) => (
						<div key={step.title} className="flex items-center sm:text-center px-2 sm:flex-col gap-8">
							<div className="relative w-14 h-14 rounded-full border border-white/10 bg-[#161616]
                flex items-center justify-center text-2xl mb-4 shrink-0">
								{step.icon}
								<span className="absolute -top-1 -right-1 w-4.5 h-4.5 rounded-full
                  bg-white text-black text-[9px] font-bold flex items-center justify-center">
									{i + 1}
								</span>
							</div>

							<div>
								<h3 className="text-white text-[13px] font-semibold mb-1.5 leading-snug">
									{step.title}
								</h3>
								<p className="text-white/40 text-[12px] leading-relaxed">
									{step.desc}
								</p>
							</div>
						</div>
					))}
				</div>
			</div>
		</section>
	)
}