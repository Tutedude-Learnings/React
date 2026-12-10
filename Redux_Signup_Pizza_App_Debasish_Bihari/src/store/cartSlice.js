import { createSelector, createSlice } from '@reduxjs/toolkit'
import { MAX_QUANTITY, quoteOrder, sumPrices } from '../menu.js'
import { submitOrder, summarizeCart } from './checkout.js'
import { CART_STORAGE, readStored } from './persistence.js'

export function makeCartItem(quote, id) {
  return {
    id,
    size: quote.size,
    crust: quote.crust,
    toppings: quote.toppings,
    sides: quote.sides,
    dipFlavour: quote.dipFlavour ?? null,
    quantity: quote.quantity,
    unitPrice: quote.size.price + quote.crust.price + sumPrices(quote.toppings),
    total: quote.total,
  }
}

function totalFits(items, newTotal, replaced) {
  if (!Number.isSafeInteger(newTotal) || newTotal <= 0) return false

  return Number.isSafeInteger(items.reduce((total, item) => (
    item.id === replaced ? total : total + item.total
  ), newTotal))
}

function restoreCart() {
  const stored = readStored('localStorage', CART_STORAGE)
  if (!Array.isArray(stored)) return []

  const items = []
  for (const storedItem of stored) {
    if (typeof storedItem?.id !== 'string' || !storedItem.id.trim() ||
      !Number.isInteger(storedItem.quantity) || storedItem.quantity < 1 || storedItem.quantity > MAX_QUANTITY ||
      !Array.isArray(storedItem.toppings) || !Array.isArray(storedItem.sides) ||
      items.some(item => item.id === storedItem.id)) continue

    const order = {
      size: storedItem.size?.id,
      crust: storedItem.crust?.id,
      quantity: storedItem.quantity,
      toppings: storedItem.toppings.map(item => item?.id),
      sides: storedItem.sides.map(item => item?.id),
      dipFlavour: storedItem.dipFlavour?.id,
    }
    const quote = quoteOrder(order)
    if (Object.values(quote.errors).every(error => !error) && totalFits(items, quote.total)) {
      items.push(makeCartItem(quote, storedItem.id))
    }
  }
  return items
}

const cartSlice = createSlice({
  name: 'cart',
  initialState: () => ({ items: restoreCart(), checkoutPending: false }),
  reducers: {
    addItem(state, { payload: item }) {
      if (!state.checkoutPending && totalFits(state.items, item.total)) state.items.push(item)
    },
    setQuantity(state, { payload: { id, quantity: specified } }) {
      if (state.checkoutPending || (typeof specified !== 'number' && typeof specified !== 'string')) return

      const item = state.items.find(row => row.id === id)
      const quantity = Number(specified)
      if (!item || !Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) return

      const total = item.unitPrice * quantity + sumPrices(item.sides)
      if (totalFits(state.items, total, id)) {
        item.quantity = quantity
        item.total = total
      }
    },
    removeItem(state, { payload: id }) {
      if (!state.checkoutPending) state.items = state.items.filter(item => item.id !== id)
    },
    clearCart(state) {
      if (!state.checkoutPending) state.items = []
    },
  },
  extraReducers(builder) {
    builder
      .addCase(submitOrder.pending, (state) => {
        state.checkoutPending = true
      })
      .addCase(submitOrder.fulfilled, (state) => {
        state.items = []
        state.checkoutPending = false
      })
      .addCase(submitOrder.rejected, (state) => {
        state.checkoutPending = false
      })
  },
})

export const cartActions = cartSlice.actions
export const selectCart = createSelector([state => state.cart.items], summarizeCart)
export default cartSlice.reducer
