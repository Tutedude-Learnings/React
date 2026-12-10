import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Heart, Menu, Moon, Search, ShoppingBasket, ShoppingCart, Sun, X } from 'lucide-react';

const links = [
  { label: 'Home', section: 'home' },
  { label: 'About Us', section: 'about' },
  { label: 'Process', section: 'process' },
  { label: 'Contact Us', section: 'contact' },
];

const focusClass = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand';
const iconButtonClass = `relative inline-flex size-10 shrink-0 items-center justify-center rounded-full text-ink transition-colors hover:bg-surface hover:text-brand motion-reduce:transition-none ${focusClass}`;

function ProductSearch({ className, query, setQuery, onSearch }) {
  function submit(event) {
    event.preventDefault();
    const trimmedQuery = query.trim();
    setQuery(trimmedQuery);
    onSearch(trimmedQuery);
  }

  return (
    <form
      aria-label="Product search"
      className={`items-center rounded-full border border-line bg-surface px-1.5 py-1 ${className}`}
      onSubmit={submit}
      role="search"
    >
      <input
        aria-label="Search products"
        className={`h-8 min-w-0 flex-1 rounded-full bg-transparent px-3 text-sm text-ink placeholder:text-muted ${focusClass}`}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search products"
        type="search"
        value={query}
      />
      <button
        aria-label="Search"
        className={`inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-brand text-cta transition-opacity hover:opacity-85 motion-reduce:transition-none ${focusClass}`}
        type="submit"
      >
        <Search aria-hidden="true" size={17} strokeWidth={2.3} />
      </button>
    </form>
  );
}

function CollectionButton({ label, count, icon: Icon, onClick }) {
  return (
    <button
      aria-description={`${count} ${count === 1 ? 'item' : 'items'}`}
      aria-label={label}
      className={iconButtonClass}
      onClick={onClick}
      type="button"
    >
      <Icon aria-hidden="true" size={20} strokeWidth={1.9} />
      {count > 0 && (
        <span
          aria-hidden="true"
          className="absolute top-0 right-0 min-w-4 rounded-full bg-brand px-1 text-center text-[0.625rem] leading-4 font-bold text-cta ring-2 ring-paper"
        >
          {count}
        </span>
      )}
    </button>
  );
}

export default function Navbar({
  theme,
  onToggleTheme,
  query,
  onQueryChange,
  onSearch,
  wishlistCount,
  cartCount,
  onOpenWishlist,
  onOpenCart,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();
  const headerRef = useRef(null);
  const menuButton = useRef(null);
  const isDark = theme === 'dark';

  useLayoutEffect(() => {
    const header = headerRef.current;
    const rootStyle = document.documentElement.style;
    const updateHeight = () => {
      rootStyle.setProperty('--grocify-header-height', `${header.getBoundingClientRect().height}px`);
    };

    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(header);

    return () => {
      observer.disconnect();
      rootStyle.removeProperty('--grocify-header-height');
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;

    function dismissOnEscape(event) {
      if (event.key !== 'Escape' || event.defaultPrevented || !menuButton.current?.getClientRects().length) return;
      event.preventDefault();
      setMenuOpen(false);
      menuButton.current?.focus();
    }

    document.addEventListener('keydown', dismissOnEscape);
    return () => document.removeEventListener('keydown', dismissOnEscape);
  }, [menuOpen]);

  function followMobileLink(section) {
    if (!menuOpen) return;
    setMenuOpen(false);
    requestAnimationFrame(() => {
      const target = document.getElementById(section);
      const heading = target?.querySelector('h1, h2') ?? target;
      if (!heading) {
        menuButton.current?.focus();
        return;
      }
      if (!heading.hasAttribute('tabindex')) heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    });
  }

  return (
    <header ref={headerRef} className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-12">
        <div className="flex min-h-16 items-center justify-between gap-2.5 lg:min-h-[4.75rem] lg:gap-6">
          <a
            className={`inline-flex shrink-0 items-center gap-2 rounded-lg text-ink ${focusClass}`}
            href="#home"
            onClick={() => followMobileLink('home')}
          >
            <span className="inline-flex size-9 items-center justify-center rounded-xl bg-brand text-cta lg:size-10">
              <ShoppingBasket aria-hidden="true" size={21} strokeWidth={2.1} />
            </span>
            <span className="flex flex-col">
              <span className="text-[1.4rem] leading-none font-extrabold tracking-[-0.06em] lg:text-[1.6rem]">Grocify</span>
              <span className="mt-0.5 text-[0.625rem] leading-none font-bold tracking-[0.04em] text-muted">Website</span>
            </span>
          </a>

          <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex xl:gap-2">
            {links.map(({ label, section }) => (
              <a
                className={`whitespace-nowrap rounded-lg px-2 py-2 text-sm font-semibold text-ink transition-colors hover:text-brand motion-reduce:transition-none ${focusClass}`}
                href={`#${section}`}
                key={section}
              >
                {label}
              </a>
            ))}
          </nav>

          <ProductSearch className="hidden w-full max-w-60 lg:flex" onSearch={onSearch} query={query} setQuery={onQueryChange} />

          <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
            <button
              aria-label="Dark theme"
              aria-pressed={isDark}
              className={iconButtonClass}
              onClick={onToggleTheme}
              type="button"
            >
              {isDark ? <Sun aria-hidden="true" size={20} strokeWidth={1.9} /> : <Moon aria-hidden="true" size={20} strokeWidth={1.9} />}
            </button>
            <CollectionButton count={wishlistCount} icon={Heart} label="Wishlist" onClick={onOpenWishlist} />
            <CollectionButton count={cartCount} icon={ShoppingCart} label="Cart" onClick={onOpenCart} />
            <button
              aria-controls={menuId}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className={`${iconButtonClass} lg:hidden`}
              onClick={() => setMenuOpen((open) => !open)}
              ref={menuButton}
              type="button"
            >
              {menuOpen ? <X aria-hidden="true" size={22} /> : <Menu aria-hidden="true" size={22} />}
            </button>
          </div>
        </div>

        <nav
          aria-label="Main navigation"
          className={`${menuOpen ? 'grid' : 'hidden'} mb-2 grid-cols-2 gap-1 rounded-2xl border border-line bg-surface p-2 lg:hidden`}
          id={menuId}
        >
          {links.map(({ label, section }) => (
            <a
              className={`rounded-lg px-3 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-paper hover:text-brand motion-reduce:transition-none ${focusClass}`}
              href={`#${section}`}
              key={section}
              onClick={() => followMobileLink(section)}
            >
              {label}
            </a>
          ))}
        </nav>

        <div className="pb-3 lg:hidden">
          <ProductSearch className="flex" onSearch={onSearch} query={query} setQuery={onQueryChange} />
        </div>
      </div>
    </header>
  );
}
