import { createSlice } from '@reduxjs/toolkit'
import { cartActions } from './cartSlice.js'
import { submitOrder } from './checkout.js'

const initialCheckout = { status: 'idle', message: '', receipt: null }

const uiSlice = createSlice({
  name: 'ui',
  initialState: { toast: null, clearCartOpen: false, checkout: initialCheckout },
  reducers: {
    showToast(state, { payload: text }) {
      state.toast = text
    },
    dismissToast(state) {
      state.toast = null
    },
    setClearCartOpen(state, { payload: open }) {
      state.clearCartOpen = Boolean(open) && state.checkout.status !== 'loading'
    },
    resetCheckout(state) {
      if (state.checkout.status !== 'loading') state.checkout = initialCheckout
    },
  },
  extraReducers(builder) {
    builder
      .addCase(cartActions.clearCart, (state) => {
        state.clearCartOpen = false
      })
      .addCase(submitOrder.pending, (state) => {
        state.clearCartOpen = false
        state.checkout = { status: 'loading', message: 'Placing your demo order…', receipt: null }
      })
      .addCase(submitOrder.fulfilled, (state, action) => {
        state.checkout = { status: 'success', message: 'Your demo order is confirmed.', receipt: action.payload }
      })
      .addCase(submitOrder.rejected, (state, action) => {
        state.checkout = {
          status: 'error',
          message: action.payload || 'The demo order did not complete. Try again.',
          receipt: null,
        }
      })
  },
})

export const uiActions = uiSlice.actions
export const selectToast = state => state.ui.toast
export const selectClearCartOpen = state => state.ui.clearCartOpen
export const selectCheckout = state => state.ui.checkout
export default uiSlice.reducer
