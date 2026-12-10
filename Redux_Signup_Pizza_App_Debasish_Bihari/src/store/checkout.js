import { createAsyncThunk, nanoid } from '@reduxjs/toolkit'

export function summarizeCart(items) {
  let count = 0
  let total = 0
  for (const item of items) {
    count += item.quantity
    total += item.total
  }
  return { items, count, total }
}

export const submitOrder = createAsyncThunk('ui/submitOrder', async (_, { getState, rejectWithValue }) => {
  const { cart, user } = getState()
  if (!cart.items.length) return rejectWithValue('Add a pizza to your cart before checking out.')
  if (!user.session) return rejectWithValue('Sign in to place your demo order.')

  const customer = user.session
  const summary = summarizeCart(cart.items)
  await new Promise(resolve => setTimeout(resolve, 450))
  if (getState().user.session?.email !== customer.email) {
    return rejectWithValue('Sign in to place your demo order.')
  }

  return { id: 'FP-' + nanoid(8).toUpperCase(), ...summary, name: customer.name }
}, { condition: (_, { getState }) => getState().ui.checkout.status !== 'loading' })
