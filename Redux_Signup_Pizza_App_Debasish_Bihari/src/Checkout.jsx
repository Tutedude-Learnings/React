import { useLayoutEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { CartItemDetails, CartTotals } from './Cart.jsx';
import { formatPrice } from './menu.js';
import { selectCart, selectCheckout, selectSession, submitOrder, uiActions } from './store/index.js';

function CheckoutItems({ items }) {
  return (
    <ul className="checkout-items" role="list">
      {items.map((item) => (
        <li className="checkout-row" key={item.id}>
          <div>
            <h3>{item.size.name} pizza × {item.quantity}</h3>
            <CartItemDetails item={item} />
          </div>
          <strong className="cart-item-total">{formatPrice(item.total)}</strong>
        </li>
      ))}
    </ul>
  );
}

export default function Checkout({ navigate, requireAccount }) {
  const dispatch = useDispatch();
  const cart = useSelector(selectCart);
  const { status, message, receipt } = useSelector(selectCheckout);
  const session = useSelector(selectSession);
  const receiptHeading = useRef(null);
  const activeReceipt = status === 'success' && !cart.items.length ? receipt : null;
  const isLoading = status === 'loading';

  useLayoutEffect(() => {
    if (activeReceipt) receiptHeading.current?.focus();
  }, [activeReceipt]);

  function keepBrowsing() {
    dispatch(uiActions.resetCheckout());
    navigate('menu');
  }

  if (activeReceipt) {
    return (
      <div className="checkout-page">
        <header className="page-header">
          <h1 tabIndex={-1} ref={receiptHeading}>Order confirmed</h1>
          <p>Demo order {activeReceipt.id}</p>
        </header>
        <section className="panel checkout-receipt" aria-labelledby="checkout-receipt-title">
          <h2 id="checkout-receipt-title">Receipt</h2>
          <p className="receipt-meta">Prepared for {activeReceipt.name}</p>
          <CheckoutItems items={activeReceipt.items} />
          <CartTotals count={activeReceipt.count} total={activeReceipt.total} />
          <div className="checkout-actions">
            <button type="button" className="button" onClick={keepBrowsing}>Keep browsing</button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <header className="page-header">
        <h1 tabIndex={-1}>Checkout</h1>
      </header>
      {cart.items.length ? (
        <div className="checkout-layout">
          <section className="panel checkout-items-panel" aria-labelledby="checkout-items-title">
            <h2 id="checkout-items-title">Your order</h2>
            <CheckoutItems items={cart.items} />
            <div className="checkout-actions">
              <button type="button" className="button button--secondary" onClick={() => navigate('cart')}>Back to cart</button>
            </div>
          </section>
          <aside className="panel checkout-summary" aria-labelledby="checkout-summary-title">
            <h2 id="checkout-summary-title">Order summary</h2>
            <CartTotals count={cart.count} total={cart.total} />
            {!session ? (
              <>
                <p className="notice">Create a local demo account to place your order.</p>
                <button type="button" className="button" onClick={requireAccount}>Go to signup</button>
              </>
            ) : (
              <>
                <p className="notice">Demo order for {session.name}</p>
                {status === 'error' && <p className="error-text" role="alert">{message || 'The demo order could not be placed. Try again.'}</p>}
                {isLoading && <p className="notice" role="status">{message || 'Placing your order…'}</p>}
                <button type="button" className="button" disabled={isLoading} onClick={() => dispatch(submitOrder())}>
                  {isLoading ? 'Placing order…' : 'Place order'}
                </button>
              </>
            )}
          </aside>
        </div>
      ) : (
        <section className="panel cart-empty" aria-label="Empty cart">
          <p>Your cart is empty.</p>
          <button type="button" className="button" onClick={() => navigate('menu')}>Browse menu</button>
        </section>
      )}
    </div>
  );
}
