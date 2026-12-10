import { configureStore, nanoid } from '@reduxjs/toolkit'
import cart, { cartActions, makeCartItem } from './cartSlice.js'
import pizza, { pizzaActions, selectPizzaQuote } from './pizzaSlice.js'
import ui, { uiActions } from './uiSlice.js'
import user from './userSlice.js'
import { ACCOUNT_STORAGE, CART_STORAGE, SESSION_STORAGE, writeStored } from './persistence.js'

export const store = configureStore({
  reducer: { user, pizza, cart, ui },
  // Signup and sign-in hold passwords in transient form state.
  devTools: false,
})

let previous = store.getState()
store.subscribe(() => {
  const state = store.getState()
  if (state.user.accounts !== previous.user.accounts) {
    writeStored('localStorage', ACCOUNT_STORAGE, state.user.accounts)
  }
  if (state.user.session !== previous.user.session) {
    const email = state.user.session?.email
    writeStored('sessionStorage', SESSION_STORAGE, email ? { email } : null)
  }
  if (state.cart.items !== previous.cart.items) {
    writeStored('localStorage', CART_STORAGE, state.cart.items)
  }
  previous = state
})

export const addConfiguredPizza = () => (dispatch, getState) => {
  const state = getState()
  if (state.ui.checkout.status === 'loading') return false

  const quote = selectPizzaQuote(state)
  const error = Object.values(quote.errors).find(Boolean)
  if (error) {
    dispatch(uiActions.showToast(error))
    return false
  }

  dispatch(cartActions.addItem(makeCartItem(quote, nanoid())))
  if (getState().cart.items === state.cart.items) {
    dispatch(uiActions.showToast('Reduce a quantity before adding to this cart.'))
    return false
  }

  dispatch(pizzaActions.resetPizza())
  dispatch(uiActions.showToast('Pizza added to your cart.'))
  return true
}

export { cartActions, selectCart } from './cartSlice.js'
export { submitOrder } from './checkout.js'
export { pizzaActions, selectPizza, selectPizzaQuote } from './pizzaSlice.js'
export { uiActions, selectCheckout, selectToast, selectClearCartOpen } from './uiSlice.js'
export {
  GENDER_OPTIONS, PASSWORD_RULES,
  userActions, submitSignup, submitLogin, selectSignup, selectLogin, selectSession,
} from './userSlice.js'
