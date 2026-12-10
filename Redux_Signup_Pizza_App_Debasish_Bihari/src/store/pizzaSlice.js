import { createSelector, createSlice } from '@reduxjs/toolkit'
import { CRUSTS, DEFAULT_ORDER, DIP_FLAVOURS, SIDES, SIZES, TOPPINGS, quoteOrder } from '../menu.js'

const pizzaSlice = createSlice({
  name: 'pizza',
  initialState: DEFAULT_ORDER,
  reducers: {
    setSize(state, { payload: id }) {
      if (!SIZES.some(item => item.id === id)) return

      state.size = id
      if (id !== 'large') {
        state.toppings = state.toppings.filter(id => !TOPPINGS.some(item => item.id === id && item.largeOnly))
      }
    },
    setCrust(state, { payload: id }) {
      if (CRUSTS.some(item => item.id === id)) state.crust = id
    },
    toggleTopping(state, { payload: id }) {
      const topping = TOPPINGS.find(item => item.id === id)
      if (!topping || (topping.largeOnly && state.size !== 'large')) return

      state.toppings = state.toppings.includes(id)
        ? state.toppings.filter(item => item !== id)
        : [...state.toppings, id]
    },
    toggleSide(state, { payload: id }) {
      if (!SIDES.some(item => item.id === id)) return

      if (state.sides.includes(id)) {
        state.sides = state.sides.filter(item => item !== id)
        if (id === 'extra-dip') state.dipFlavour = ''
      } else {
        state.sides.push(id)
      }
    },
    setQuantity(state, { payload: value }) {
      if (typeof value === 'string' || typeof value === 'number') state.quantity = String(value)
    },
    setDipFlavour(state, { payload: id }) {
      if (state.sides.includes('extra-dip') && (!id || DIP_FLAVOURS.some(item => item.id === id))) {
        state.dipFlavour = id || ''
      }
    },
    resetPizza() {
      return DEFAULT_ORDER
    },
  },
})

export const pizzaActions = pizzaSlice.actions
export const selectPizza = state => state.pizza
export const selectPizzaQuote = createSelector([selectPizza], quoteOrder)
export default pizzaSlice.reducer
