import { useEffect, useLayoutEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { formatPrice } from './menu.js';
import { cartActions, selectCart, selectClearCartOpen, uiActions } from './store/index.js';

const MIN_QUANTITY = 1;
const MAX_QUANTITY = 12;

export function CartItemDetails({ item }) {
  const sides = item.sides.map((side) => (
    side.id === 'extra-dip' && item.dipFlavour ? `${side.name} (${item.dipFlavour.name})` : side.name
  ));
  return (
    <div className="cart-item-details">
      <p>{item.crust.name} crust</p>
      {item.toppings.length > 0 && <p>Toppings · {item.toppings.map(({ name }) => name).join(', ')}</p>}
      {sides.length > 0 && <p>Sides · {sides.join(', ')}</p>}
    </div>
  );
}

export function CartTotals({ count, total, live = false }) {
  return (
    <dl className="cart-totals" aria-live={live ? 'polite' : undefined}>
      <div><dt>Items</dt><dd>{count}</dd></div>
      <div><dt>Total</dt><dd>{formatPrice(total)}</dd></div>
    </dl>
  );
}

function CartRow({ item, onQuantityChange, onRemove }) {
  const name = `${item.size.name} pizza`;

  return (
    <li className="cart-row" data-cart-id={item.id}>
      <div className="cart-item-title">
        <h3>{name}</h3>
        <CartItemDetails item={item} />
        <p className="cart-item-unit">{formatPrice(item.unitPrice)} each</p>
      </div>
      <div className="cart-quantity" aria-label={`Quantity for ${name}`} role="group">
        <button
          type="button"
          aria-label={`Decrease quantity for ${name}`}
          data-quantity-step="decrease"
          disabled={item.quantity <= MIN_QUANTITY}
          onClick={(event) => onQuantityChange(item, -1, event.currentTarget)}
        >
          −
        </button>
        <span>{item.quantity}</span>
        <button
          type="button"
          aria-label={`Increase quantity for ${name}`}
          data-quantity-step="increase"
          disabled={item.quantity >= MAX_QUANTITY}
          onClick={(event) => onQuantityChange(item, 1, event.currentTarget)}
        >
          +
        </button>
      </div>
      <strong className="cart-item-total">{formatPrice(item.total)}</strong>
      <button
        type="button"
        className="cart-remove"
        aria-label={`Remove ${name}`}
        onClick={(event) => onRemove(item.id, event.currentTarget)}
      >
        Remove
      </button>
    </li>
  );
}

export default function Cart({ navigate }) {
  const dispatch = useDispatch();
  const cart = useSelector(selectCart);
  const clearCartOpen = useSelector(selectClearCartOpen);
  const clearDialog = useRef(null);
  const browseButton = useRef(null);
  const focusEmptyCart = useRef(false);

  useLayoutEffect(() => {
    const dialog = clearDialog.current;
    if (clearCartOpen && !dialog.open) dialog.showModal();
    else if (!clearCartOpen && dialog.open) dialog.close();

    if (!cart.items.length && focusEmptyCart.current) {
      focusEmptyCart.current = false;
      browseButton.current?.focus();
    }
  }, [clearCartOpen, cart.items.length]);

  useEffect(() => () => {
    dispatch(uiActions.setClearCartOpen(false));
  }, [dispatch]);

  function changeQuantity(item, difference, button) {
    const quantity = item.quantity + difference;
    const reachesLimit = quantity === MIN_QUANTITY || quantity === MAX_QUANTITY;
    if (reachesLimit && button === button.ownerDocument.activeElement) {
      const otherStep = difference > 0 ? 'decrease' : 'increase';
      button.parentElement.querySelector(`[data-quantity-step="${otherStep}"]`)?.focus();
    }
    dispatch(cartActions.setQuantity({ id: item.id, quantity }));
  }

  function removeItem(id, button) {
    if (button === button.ownerDocument.activeElement) {
      const row = button.closest('li');
      const adjacent = row.nextElementSibling ?? row.previousElementSibling;
      if (adjacent) {
        adjacent.querySelector('button[data-quantity-step]:not(:disabled)')?.focus();
      } else {
        focusEmptyCart.current = true;
      }
    }
    dispatch(cartActions.removeItem(id));
  }

  function closeClearCart() {
    dispatch(uiActions.setClearCartOpen(false));
  }

  function confirmClearCart() {
    focusEmptyCart.current = true;
    closeClearCart();
    dispatch(cartActions.clearCart());
  }

  return (
    <div className="cart-page">
      <header className="page-header">
        <h1 tabIndex={-1}>Your cart</h1>
      </header>
      <div className="cart-layout">
        <section className="panel cart-items-panel" aria-labelledby="cart-items-title">
          <div className="cart-items-heading">
            <h2 id="cart-items-title">Cart items</h2>
            {cart.items.length > 0 && (
              <button type="button" className="button button--secondary" onClick={() => dispatch(uiActions.setClearCartOpen(true))}>
                Clear cart
              </button>
            )}
          </div>
          {cart.items.length > 0 ? (
            <ul className="cart-items" role="list">
              {cart.items.map((item) => (
                <CartRow key={item.id} item={item} onQuantityChange={changeQuantity} onRemove={removeItem} />
              ))}
            </ul>
          ) : (
            <div className="cart-empty">
              <p>Your cart is empty.</p>
              <button type="button" className="button button--secondary" ref={browseButton} onClick={() => navigate('menu')}>
                Browse menu
              </button>
            </div>
          )}
        </section>

        <aside className="panel cart-summary" aria-labelledby="cart-summary-title">
          <h2 id="cart-summary-title">Order summary</h2>
          <CartTotals count={cart.count} total={cart.total} live />
          <button type="button" className="button" disabled={!cart.items.length} onClick={() => navigate('checkout')}>
            Checkout
          </button>
        </aside>
      </div>

      <dialog
        className="cart-dialog"
        ref={clearDialog}
        aria-labelledby="clear-cart-title"
        aria-describedby="clear-cart-description"
        onCancel={(event) => {
          event.preventDefault();
          closeClearCart();
        }}
      >
        <h2 id="clear-cart-title">Clear your cart?</h2>
        <p id="clear-cart-description">This removes all items in your cart.</p>
        <div className="dialog-actions">
          <button type="button" className="button button--secondary" onClick={closeClearCart}>Keep items</button>
          <button type="button" className="button" onClick={confirmClearCart}>Clear cart</button>
        </div>
      </dialog>
    </div>
  );
}
