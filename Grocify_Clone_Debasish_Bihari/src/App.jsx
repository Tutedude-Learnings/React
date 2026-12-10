import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight, Heart, Leaf, Minus, PackageCheck, Plus, ShoppingBag, Sprout, X,
} from 'lucide-react'
import Hero from './components/Hero.jsx'
import Navbar from './components/Navbar.jsx'
import producePhoto from './assets/produce-triptych.png'

const products = [
  { id: 'apples', name: 'Orchard Apples', group: 'Fruit', unit: '500 g', price: 129, color: '#f6e5d7' },
  { id: 'tomatoes', name: 'Vine Tomatoes', group: 'Vegetables', unit: '500 g', price: 89, color: '#f9e3d3' },
  { id: 'carrots', name: 'Garden Carrots', group: 'Vegetables', unit: '500 g', price: 69, color: '#edf1da' },
]
const money = new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', maximumFractionDigits: 0,
})
const steps = [
  { icon: Sprout, title: 'Pick what’s fresh', detail: 'Start with seasonal fruit and vegetables.' },
  { icon: ShoppingBag, title: 'Build your basket', detail: 'Add what you need and adjust quantities in your cart.' },
  { icon: PackageCheck, title: 'Review your order', detail: 'Check the items and subtotal together in one place.' },
]
const storageKey = 'grocify-homepage-v1'

function readPreferences() {
  let saved
  try {
    saved = JSON.parse(localStorage.getItem(storageKey))
  } catch {
    // The demo can still run when browser storage is unavailable.
  }
  const savedWishlist = Array.isArray(saved?.wishlist) ? saved.wishlist : []
  const cart = {}
  for (const product of products) {
    const quantity = saved?.cart?.[product.id]
    if (Number.isInteger(quantity) && quantity > 0) cart[product.id] = Math.min(99, quantity)
  }
  return {
    cart,
    theme: saved?.theme === 'dark' ? 'dark' : 'light',
    wishlist: products.filter(({ id }) => savedWishlist.includes(id)).map(({ id }) => id),
  }
}

function ProductCard({ item, index, saved, onSave, onAdd }) {
  return (
    <article className="relative min-w-0 overflow-hidden rounded-3xl border border-line bg-paper transition-shadow hover:shadow-[0_12px_30px_rgba(58,49,30,0.09)]">
      <div className="product-image h-42 sm:h-44" style={{ backgroundColor: item.color }}>
        <img
          alt=""
          src={producePhoto}
          loading="lazy"
          decoding="async"
          style={{ '--product-column': index }}
        />
      </div>
      <button
        type="button"
        aria-label={`Save ${item.name}`}
        aria-pressed={saved}
        onClick={() => onSave(item)}
        className="absolute top-3 right-3 grid size-10 place-items-center rounded-full border border-line bg-paper text-brand-ink shadow-sm transition hover:-translate-y-0.5 hover:bg-peach motion-reduce:transform-none"
      >
        <Heart size={18} aria-hidden="true" fill={saved ? 'currentColor' : 'none'} />
      </button>
      <div className="flex items-end justify-between gap-3 p-5">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-muted">{item.group} · {item.unit}</p>
          <h3 className="mt-1.5 text-lg font-bold tracking-tight">{item.name}</h3>
          <p className="mt-1.5 font-bold">{money.format(item.price)}</p>
        </div>
        <button
          type="button"
          aria-label={`Add ${item.name} to cart`}
          className="grid size-10 shrink-0 place-items-center rounded-full bg-brand text-cta transition hover:-translate-y-0.5 hover:brightness-95 motion-reduce:transform-none"
          onClick={() => onAdd(item)}
        >
          <Plus size={20} aria-hidden="true" />
        </button>
      </div>
    </article>
  )
}

function CollectionDialog({ view, cart, wishlist, onClose, onQuantity, onSave, onAdd }) {
  const dialog = useRef(null)
  const closeButton = useRef(null)
  const isCart = view === 'cart'
  const visibleProducts = products.filter(({ id }) => isCart ? cart[id] : wishlist.includes(id))
  const subtotal = visibleProducts.reduce((sum, item) => sum + item.price * (cart[item.id] ?? 0), 0)

  useEffect(() => {
    const node = dialog.current
    if (!node.open) node.showModal()
  }, [])

  return (
    <dialog
      ref={dialog}
      aria-labelledby="collection-title"
      onClose={onClose}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-auto rounded-3xl border border-line bg-paper p-5 text-ink shadow-2xl sm:p-7"
    >
      <div className="flex items-center justify-between gap-4">
        <h2 id="collection-title" className="text-2xl font-extrabold tracking-tight">
          {isCart ? 'Your cart' : 'Your wishlist'}
        </h2>
        <button
          type="button"
          aria-label="Close"
          className="grid size-10 shrink-0 place-items-center rounded-full bg-surface hover:bg-peach"
          ref={closeButton}
          onClick={() => dialog.current.close()}
        >
          <X size={20} aria-hidden="true" />
        </button>
      </div>
      {visibleProducts.length ? (
        <ul className="mt-4 divide-y divide-line">
          {visibleProducts.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
              <div>
                <p className="font-bold">{item.name}</p>
                <p className="text-sm text-muted">{money.format(item.price)} · {item.unit}</p>
              </div>
              {isCart ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    className="quantity-button"
                    aria-label={`Remove one ${item.name}`}
                    onClick={() => {
                      if (cart[item.id] === 1) closeButton.current.focus()
                      onQuantity(item, -1)
                    }}
                  >
                    <Minus size={16} aria-hidden="true" />
                  </button>
                  <span className="min-w-6 text-center text-sm font-bold" aria-label={`Quantity ${cart[item.id]}`}>{cart[item.id]}</span>
                  <button type="button" className="quantity-button" aria-label={`Add one ${item.name}`} onClick={() => onQuantity(item, 1)} disabled={cart[item.id] >= 99}>
                    <Plus size={16} aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <button type="button" className="rounded-full bg-brand px-3 py-2 text-sm font-bold text-cta hover:brightness-95" onClick={() => onAdd(item)}>Add to cart</button>
                  <button
                    type="button"
                    className="quantity-button"
                    aria-label={`Remove ${item.name} from wishlist`}
                    onClick={() => {
                      closeButton.current.focus()
                      onSave(item)
                    }}
                  >
                    <X size={16} aria-hidden="true" />
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 rounded-xl bg-surface p-4 text-sm text-muted">
          {isCart ? 'Your cart is empty. Add produce from the shop to start a basket.' : 'Save produce with the heart button to find it here later.'}
        </p>
      )}
      {isCart && visibleProducts.length > 0 && (
        <p className="mt-3 flex justify-between border-t border-line pt-4 font-bold"><span>Subtotal</span><span>{money.format(subtotal)}</span></p>
      )}
    </dialog>
  )
}

export default function App() {
  const [preferences, setPreferences] = useState(readPreferences)
  const [searchInput, setSearchInput] = useState('')
  const [query, setQuery] = useState('')
  const [view, setView] = useState(null)
  const shopHeading = useRef(null)
  const { cart, theme, wishlist } = preferences
  const cartCount = Object.values(cart).reduce((count, quantity) => count + quantity, 0)
  const normalizedQuery = query.toLowerCase()
  const visibleProducts = products.filter((item) =>
    `${item.name} ${item.group}`.toLowerCase().includes(normalizedQuery),
  )

  useEffect(() => {
    const section = document.getElementById(window.location.hash.slice(1))
    section?.scrollIntoView({ behavior: 'instant' })
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem(storageKey, JSON.stringify(preferences))
    } catch {
      // State remains available in the current page.
    }
  }, [preferences, theme])

  function search(value) {
    console.log(value)
    setQuery(value)
    shopHeading.current?.focus({ preventScroll: true })
    shopHeading.current?.scrollIntoView({ block: 'start' })
  }

  function toggleSaved({ id }) {
    setPreferences((current) => ({
      ...current,
      wishlist: current.wishlist.includes(id)
        ? current.wishlist.filter((saved) => saved !== id)
        : [...current.wishlist, id],
    }))
  }

  function adjustQuantity({ id }, change) {
    setPreferences((current) => {
      const amount = Math.min(99, Math.max(0, (current.cart[id] ?? 0) + change))
      const nextCart = { ...current.cart }
      if (amount) nextCart[id] = amount
      else delete nextCart[id]
      return { ...current, cart: nextCart }
    })
  }

  return (
    <>
      <a href="#home" className="skip-link">Skip to content</a>
      <Navbar
        theme={theme}
        onToggleTheme={() => setPreferences((current) => ({ ...current, theme: current.theme === 'dark' ? 'light' : 'dark' }))}
        query={searchInput}
        onQueryChange={setSearchInput}
        onSearch={search}
        wishlistCount={wishlist.length}
        cartCount={cartCount}
        onOpenWishlist={() => setView('wishlist')}
        onOpenCart={() => setView('cart')}
      />
      <p className="sr-only" role="status">
        {cartCount} in cart. {wishlist.length} in wishlist.
      </p>
      <main id="home" tabIndex={-1}>
        <Hero />
        <section id="about" aria-labelledby="about-title" className="border-y border-line bg-peach">
          <div className="content-width flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:gap-5">
            <div className="grid size-12 shrink-0 place-items-center rounded-full bg-paper text-brand-ink">
              <Leaf size={23} aria-hidden="true" />
            </div>
            <div>
              <h2 id="about-title" className="text-lg font-extrabold tracking-tight">From the market to your kitchen</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted">Seasonal produce for quick lunches, family dinners, and everything in between.</p>
            </div>
          </div>
        </section>

        <section id="shop" aria-labelledby="shop-title" className="bg-surface">
          <div className="content-width py-12 sm:py-16">
            <h2 id="shop-title" ref={shopHeading} tabIndex={-1} className="section-title">Shop seasonal produce</h2>
            {query && (
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                <p role="status" className="text-muted">
                  {visibleProducts.length} {visibleProducts.length === 1 ? 'result' : 'results'} for “{query}”
                </p>
                <button
                  type="button"
                  className="rounded-sm font-bold text-brand-ink underline"
                  onClick={() => {
                    setSearchInput('')
                    setQuery('')
                    shopHeading.current?.focus({ preventScroll: true })
                  }}
                >Clear search</button>
              </div>
            )}
            {visibleProducts.length ? (
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
                {visibleProducts.map((item) => (
                  <ProductCard
                    key={item.id}
                    item={item}
                    index={products.indexOf(item)}
                    saved={wishlist.includes(item.id)}
                    onSave={toggleSaved}
                    onAdd={(product) => adjustQuantity(product, 1)}
                  />
                ))}
              </div>
            ) : (
              <p className="mt-6 rounded-2xl border border-line bg-paper p-5 text-muted">Try “apples”, “tomatoes”, or “carrots”.</p>
            )}
          </div>
        </section>

        <section id="process" aria-labelledby="process-title" className="content-width py-12 sm:py-16">
          <h2 id="process-title" className="section-title">How it works</h2>
          <ol className="mt-6 grid gap-4 sm:grid-cols-3">
            {steps.map(({ icon: Icon, title, detail }) => (
              <li key={title} className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
                <Icon aria-hidden="true" size={23} className="text-brand-ink" />
                <h3 className="mt-3 font-extrabold">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{detail}</p>
              </li>
            ))}
          </ol>
        </section>
      </main>

      <footer id="contact" aria-labelledby="contact-title" className="border-t border-line bg-peach">
        <div className="content-width flex flex-col gap-4 py-7 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 id="contact-title" className="font-extrabold">Contact Us</h2>
            <p className="mt-1 text-sm text-muted">For feedback on this grocery demo, contact your Tutedude mentor.</p>
          </div>
          <a href="#home" className="inline-flex w-fit items-center gap-2 rounded-sm text-sm font-bold text-brand-ink hover:underline">
            Back to top <ArrowRight aria-hidden="true" size={16} />
          </a>
        </div>
      </footer>

      {view && (
        <CollectionDialog
          view={view}
          cart={cart}
          wishlist={wishlist}
          onClose={() => setView(null)}
          onQuantity={adjustQuantity}
          onSave={toggleSaved}
          onAdd={(item) => adjustQuantity(item, 1)}
        />
      )}
    </>
  )
}
