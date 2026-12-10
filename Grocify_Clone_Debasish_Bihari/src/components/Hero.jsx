import { motion, useReducedMotion } from 'framer-motion'
import { Leaf } from 'lucide-react'
import basket from '../assets/basket.png'

export default function Hero() {
  const reduceMotion = useReducedMotion()

  return (
    <section aria-labelledby="hero-title" className="overflow-hidden bg-paper">
      <div className="mx-auto grid max-w-7xl items-center gap-9 px-6 py-12 sm:gap-11 sm:py-16 md:grid-cols-[1.06fr_1fr] md:gap-7 lg:gap-12 lg:px-12 lg:py-20">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="text-center md:text-left"
        >
          <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-2 text-sm font-semibold text-ink">
            <Leaf aria-hidden="true" className="size-4 text-[#ad450c]" strokeWidth={2.2} />
            Export Best Quality…
          </p>
          <h1 id="hero-title" className="mx-auto mt-5 max-w-[12ch] text-balance text-[clamp(2.55rem,5.6vw,5.2rem)] leading-[0.99] font-black tracking-[-0.067em] text-ink md:mx-0">
            Tasty Organic{' '}
            <span className="text-[#c64e0b]">Fruits &amp; Veggies</span>{' '}
            In Your City
          </h1>
          <p className="mx-auto mt-5 max-w-[36ch] text-base leading-relaxed text-muted sm:text-lg md:mx-0">
            Fresh seasonal produce for the meals you make every day.
          </p>
          <a
            href="#shop"
            className="mt-7 inline-flex min-h-12 items-center justify-center rounded-full bg-linear-to-r from-[#f97316] to-[#fb923c] px-7 py-3 text-base font-bold text-[#361b0f] shadow-[0_8px_22px_rgba(203,91,23,0.17)] transition-[filter] hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9a3412] motion-reduce:transition-none"
          >
            Shop Now
          </a>
        </motion.div>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="relative isolate mx-auto aspect-[1.14] w-full max-w-[35rem] overflow-hidden rounded-4xl border border-[#f2dfbb] bg-peach bg-[radial-gradient(ellipse_at_52%_54%,#fff5de_0%,#ffebc6_65%,#fff3dc_100%)] md:mx-0"
        >
          <div aria-hidden="true" className="pointer-events-none absolute inset-[11%] rounded-[50%] border border-white/75" />
          <img
            src={basket}
            alt="A woven basket of fresh organic fruit and vegetables"
            fetchPriority="high"
            decoding="async"
            className="basket-float relative z-10 h-full w-full object-contain p-[3%] drop-shadow-[0_16px_20px_rgba(111,59,24,0.12)]"
          />
        </motion.div>
      </div>
    </section>
  )
}
