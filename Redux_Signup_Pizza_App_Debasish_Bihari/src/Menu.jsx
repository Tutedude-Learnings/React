import { useDispatch, useSelector } from 'react-redux'
import hero from './assets/pizza-hero.jpg'
import { CRUSTS, DIP_FLAVOURS, SIDES, SIZES, TOPPINGS, formatPrice } from './menu.js'
import { pizzaActions, selectCart, selectPizza, selectPizzaQuote } from './store/index.js'

function Choices({ title, className = '', items, selected, onSelect, blocked = [] }) {
  return (
    <fieldset className={'choice-group ' + className}>
      <legend>{title}</legend>
      <div className="choice-grid">
        {items.map((item) => {
          const disabled = blocked.includes(item.id)
          const checked = selected.includes(item.id)
          return (
            <label className="choice" data-selected={checked} data-disabled={disabled} key={item.id}>
              <input type="checkbox" checked={checked} onChange={() => onSelect(item.id)} disabled={disabled} />
              <span>{item.name}{disabled && <small>Large only</small>}</span>
              <strong>{'+' + formatPrice(item.price)}</strong>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

function Preview({ quote, cartCount, navigate }) {
  const { size, crust, toppings, sides, needsDip, dipFlavour, quantity, total, errors } = quote
  const validQuantity = !errors.quantity
  const breakdown = [
    ...(size ? [[size.name + ' pizza' + (quantity > 1 ? ' × ' + quantity : ''), size.price, true]] : []),
    ...(crust ? [[crust.name + ' crust', crust.price, true]] : []),
    ...toppings.map(({ name, price }) => [name, price, true]),
    ...sides.map(({ name, price, id }) => [
      needsDip && dipFlavour && id === 'extra-dip' ? name + ' · ' + dipFlavour.name : name,
      price,
      false,
    ]),
  ]
  const canAdd = total !== null && !Object.values(errors).some(Boolean)

  return (
    <aside className="panel preview" aria-labelledby="preview-heading">
      <h2 id="preview-heading">Your pizza</h2>
      <dl className="price-lines">
        {breakdown.map(([label, price, perPizza]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{perPizza && !validQuantity ? '—' : price === 0 ? 'Included' : formatPrice(price * (perPizza ? quantity : 1))}</dd>
          </div>
        ))}
      </dl>
      <div className="price-total">
        <span>Estimated total</span>
        <strong aria-live="polite">{total === null ? '—' : formatPrice(total)}</strong>
      </div>
      <p className="field-hint">Crust and toppings are priced per pizza. Sides are charged once per cart item.</p>
      <div className="button-row preview__buttons">
        <button className="button" type="submit" form="pizza-builder" disabled={!canAdd}>Add to cart</button>
        {cartCount > 0 && <button className="button button--secondary" type="button" onClick={() => navigate('cart')}>View cart</button>}
      </div>
    </aside>
  )
}

export default function Menu({ navigate, onAddPizza }) {
  const dispatch = useDispatch()
  const pizza = useSelector(selectPizza)
  const quote = useSelector(selectPizzaQuote)
  const cartCount = useSelector((state) => selectCart(state).count)
  const blocked = pizza.size === 'large' ? [] : TOPPINGS.filter((item) => item.largeOnly).map((item) => item.id)

  function submitPizza(event) {
    event.preventDefault()
    onAddPizza(event.nativeEvent.submitter)
  }

  return (
    <>
      <section className="menu-hero" aria-labelledby="menu-heading">
        <div className="menu-hero__copy">
          <h1 id="menu-heading">Build your pizza</h1>
          <p>Choose a size, make it yours, and add it to your order.</p>
        </div>
        <img src={hero} alt="Stone-baked pizza with mozzarella, tomato and basil" width="1672" height="941" />
      </section>

      <div className="order-layout">
        <form className="panel pizza-builder" id="pizza-builder" aria-label="Customize your pizza" onSubmit={submitPizza} noValidate>
          <fieldset className="choice-group">
            <legend>Pizza size</legend>
            <div className="size-grid">
              {SIZES.map((size) => (
                <label className="size-choice" data-selected={pizza.size === size.id} key={size.id}>
                  <input type="radio" name="size" value={size.id} checked={pizza.size === size.id} onChange={() => dispatch(pizzaActions.setSize(size.id))} />
                  <span>
                    <strong>{size.name}</strong>
                    <small>{size.inches}″</small>
                  </span>
                  <strong>{formatPrice(size.price)}</strong>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="field">
            <label htmlFor="pizza-crust">Crust</label>
            <select id="pizza-crust" value={pizza.crust} onChange={(event) => dispatch(pizzaActions.setCrust(event.target.value))}>
              {CRUSTS.map(({ id, name, price }) => <option key={id} value={id}>{price ? name + ' (+' + formatPrice(price) + ')' : name}</option>)}
            </select>
          </div>

          <Choices
            title="Toppings"
            items={TOPPINGS}
            selected={pizza.toppings}
            blocked={blocked}
            onSelect={(id) => dispatch(pizzaActions.toggleTopping(id))}
          />
          <Choices
            title="Sides & drinks"
            items={SIDES}
            selected={pizza.sides}
            onSelect={(id) => dispatch(pizzaActions.toggleSide(id))}
          />

          {quote.needsDip && (
            <div className="field">
              <label htmlFor="dip-flavour">Dip flavour</label>
              <select
                id="dip-flavour"
                value={pizza.dipFlavour}
                onChange={(event) => dispatch(pizzaActions.setDipFlavour(event.target.value))}
                aria-invalid={Boolean(quote.errors.dipFlavour)}
                aria-describedby={quote.errors.dipFlavour ? 'dip-error' : undefined}
              >
                <option value="">Select a flavour</option>
                {DIP_FLAVOURS.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
              </select>
              {quote.errors.dipFlavour && <p id="dip-error" className="error-text">{quote.errors.dipFlavour}</p>}
            </div>
          )}

          <div className="field quantity-field">
            <label htmlFor="pizza-quantity">Quantity</label>
            <input
              id="pizza-quantity"
              type="number"
              min="1"
              max="12"
              step="1"
              value={pizza.quantity}
              onChange={(event) => dispatch(pizzaActions.setQuantity(event.target.value))}
              aria-invalid={Boolean(quote.errors.quantity)}
              aria-describedby={quote.errors.quantity ? 'quantity-error' : undefined}
            />
            {quote.errors.quantity && <p id="quantity-error" className="error-text">{quote.errors.quantity}</p>}
          </div>
        </form>

        <Preview quote={quote} cartCount={cartCount} navigate={navigate} />
      </div>
    </>
  )
}
