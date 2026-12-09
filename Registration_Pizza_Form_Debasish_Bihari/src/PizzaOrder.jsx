import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { CRUSTS, DEFAULT_ORDER, DIP_FLAVOURS, SIDES, SIZES, TOPPINGS, formatPrice, quoteOrder } from './pizzaMenu.js';

const formId = 'pizza-order-form';

function OptionGroup({ name, label, options, selected, onToggle, disabled }) {
  return (
    <fieldset className="field" disabled={disabled}>
      <legend>{label}</legend>
      <div className="option-grid">
        {options.map((option) => {
          const checked = selected.includes(option.id);
          return (
            <label className="option-card" data-selected={checked} key={option.id}>
              <input name={name} value={option.id} type="checkbox" checked={checked} onChange={() => onToggle(name, option.id)} />
              <span className="option-name">{option.name}</span>
              <span className="option-price">+{formatPrice(option.price)}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function OrderLine({ label, value }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function OrderDetails({ quote, live = false }) {
  const { size, crust, toppings, sides, dipFlavour, quantity, total } = quote;
  const pizzaPrice = (price) => total === null ? '—' : formatPrice(price * quantity);
  return (
    <>
      <dl className="order-lines">
        <OrderLine
          label={size ? `${size.name} pizza${total === null ? '' : ` × ${quantity}`}` : 'Pizza'}
          value={size ? pizzaPrice(size.price) : 'Choose a size'}
        />
        {crust && <OrderLine label={`${crust.name} crust`} value={crust.price === 0 ? 'Included' : pizzaPrice(crust.price)} />}
        {toppings.length ? toppings.map((item) => (
          <OrderLine key={item.id} label={item.name} value={pizzaPrice(item.price)} />
        )) : <OrderLine label="Toppings" value="None" />}
        {sides.length ? sides.map((item) => (
          <OrderLine
            key={item.id}
            label={item.id === 'extra-dip' ? `${item.name} (${dipFlavour?.name ?? 'choose a flavour'})` : item.name}
            value={formatPrice(item.price)}
          />
        )) : <OrderLine label="Sides" value="None" />}
      </dl>
      <p className="order-total" role={live ? 'status' : undefined}>
        <span>Total</span>
        <strong>{total === null ? '—' : formatPrice(total)}</strong>
      </p>
    </>
  );
}

export default function PizzaOrder() {
  const [order, setOrder] = useState(DEFAULT_ORDER);
  const [attempted, setAttempted] = useState(false);
  const [isSubmitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const initialSize = useRef(null);
  const receiptHeading = useRef(null);
  const restarting = useRef(false);
  const nextReceiptNumber = useRef(1);
  const pendingTimer = useRef(null);
  const quote = quoteOrder(order);
  const errors = quote.errors;

  useLayoutEffect(() => {
    if (receipt) {
      receiptHeading.current?.focus();
    } else if (restarting.current) {
      restarting.current = false;
      initialSize.current?.focus();
    }
  }, [receipt]);

  useEffect(() => () => window.clearTimeout(pendingTimer.current), []);

  function update(event) {
    const { name, value } = event.currentTarget;
    setOrder((current) => ({ ...current, [name]: value }));
  }

  function toggleOption(name, id) {
    setOrder((current) => {
      const removing = current[name].includes(id);
      const selection = removing ? current[name].filter((value) => value !== id) : [...current[name], id];
      const dipFlavour = name === 'sides' && id === 'extra-dip' && removing ? '' : current.dipFlavour;
      return { ...current, [name]: selection, dipFlavour };
    });
  }

  function resetOrder() {
    setOrder(DEFAULT_ORDER);
    setAttempted(false);
  }

  function newOrder() {
    restarting.current = true;
    resetOrder();
    setReceipt(null);
  }

  function placeOrder(event) {
    event.preventDefault();
    if (pendingTimer.current !== null) return;
    const invalidField = Object.keys(errors).find((name) => errors[name]);
    if (invalidField) {
      setAttempted(true);
      event.currentTarget.querySelector(`[name="${invalidField}"]`)?.focus();
      return;
    }

    setSubmitting(true);
    pendingTimer.current = window.setTimeout(() => {
      const number = `MP-${String(nextReceiptNumber.current).padStart(4, '0')}`;
      nextReceiptNumber.current += 1;
      pendingTimer.current = null;
      setSubmitting(false);
      setReceipt({ number, quote });
    }, 350);
  }

  if (receipt) {
    return (
      <section className="summary-card receipt-card" aria-labelledby="pizza-receipt-title">
        <div className="success-panel">
          <h2 id="pizza-receipt-title" tabIndex={-1} ref={receiptHeading}>Order confirmed</h2>
          <p>Demo order {receipt.number}</p>
        </div>
        <OrderDetails quote={receipt.quote} />
        <div className="form-actions">
          <button type="button" className="button button-primary" onClick={newOrder}>New order</button>
        </div>
      </section>
    );
  }

  const sizeError = attempted ? errors.size : '';
  const crustError = attempted ? errors.crust : '';
  const dipError = attempted ? errors.dipFlavour : '';

  return (
    <div className="order-layout">
      <form id={formId} className="form-card pizza-form" aria-labelledby="pizza-heading" aria-busy={isSubmitting || undefined} onSubmit={placeOrder} noValidate>
        <fieldset className="field" disabled={isSubmitting}>
          <legend>Pizza size</legend>
          <div className="choice-grid">
            {SIZES.map((size) => (
              <label className="choice-card" data-selected={order.size === size.id} key={size.id}>
                <input
                  name="size"
                  type="radio"
                  value={size.id}
                  checked={order.size === size.id}
                  onChange={update}
                  ref={size.id === DEFAULT_ORDER.size ? initialSize : undefined}
                  aria-invalid={Boolean(sizeError) || undefined}
                  aria-describedby={sizeError ? 'pizza-size-error' : undefined}
                  required
                />
                <span className="choice-name">{size.name}</span>
                <span className="choice-detail">{size.inches}″</span>
                <strong className="choice-price">{formatPrice(size.price)}</strong>
              </label>
            ))}
          </div>
          {sizeError && <p className="field-error" id="pizza-size-error" role="alert">{sizeError}</p>}
        </fieldset>

        <div className="field">
          <label htmlFor="pizza-crust">Crust</label>
          <select
            id="pizza-crust"
            name="crust"
            value={order.crust}
            onChange={update}
            aria-invalid={Boolean(crustError) || undefined}
            aria-describedby={crustError ? 'pizza-crust-error' : undefined}
            disabled={isSubmitting}
            required
          >
            {CRUSTS.map((crust) => (
              <option key={crust.id} value={crust.id}>
                {crust.name} {crust.price ? `(+${formatPrice(crust.price)})` : '(included)'}
              </option>
            ))}
          </select>
          {crustError && <p className="field-error" id="pizza-crust-error" role="alert">{crustError}</p>}
        </div>

        <OptionGroup name="toppings" label="Toppings" options={TOPPINGS} selected={order.toppings} onToggle={toggleOption} disabled={isSubmitting} />
        <OptionGroup name="sides" label="Sides" options={SIDES} selected={order.sides} onToggle={toggleOption} disabled={isSubmitting} />

        {quote.needsDip && (
          <div className="field">
            <label htmlFor="pizza-dip">Dip flavour</label>
            <select
              id="pizza-dip"
              name="dipFlavour"
              value={order.dipFlavour}
              onChange={update}
              aria-invalid={Boolean(dipError) || undefined}
              aria-describedby={dipError ? 'pizza-dip-error' : undefined}
              disabled={isSubmitting}
              required
            >
              <option value="">Choose a flavour</option>
              {DIP_FLAVOURS.map((flavour) => <option key={flavour.id} value={flavour.id}>{flavour.name}</option>)}
            </select>
            {dipError && <p className="field-error" id="pizza-dip-error" role="alert">{dipError}</p>}
          </div>
        )}

        <div className="field">
          <label htmlFor="pizza-quantity">Quantity</label>
          <input
            id="pizza-quantity"
            name="quantity"
            type="number"
            min="1"
            step="1"
            value={order.quantity}
            onChange={update}
            aria-invalid={Boolean(errors.quantity) || undefined}
            aria-describedby={errors.quantity ? 'pizza-quantity-error' : undefined}
            disabled={isSubmitting}
            required
          />
          {errors.quantity && <p className="field-error" id="pizza-quantity-error" role="alert">{errors.quantity}</p>}
        </div>
      </form>

      <aside className="summary-card order-summary" aria-labelledby="pizza-summary-title">
        <h2 id="pizza-summary-title">Order summary</h2>
        <OrderDetails quote={quote} live />
        <p className="field-hint">Crust and toppings are priced per pizza. Sides are priced per order.</p>
        <div className="form-actions">
          <button type="submit" form={formId} className="button button-primary" disabled={isSubmitting}>
            {isSubmitting ? 'Placing order…' : 'Place order'}
          </button>
          <button type="button" className="button button-secondary" onClick={resetOrder} disabled={isSubmitting}>Reset</button>
        </div>
      </aside>
    </div>
  );
}
