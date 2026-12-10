export const SIZES = [
  { id: 'small', name: 'Small', inches: 8, price: 249 },
  { id: 'medium', name: 'Medium', inches: 10, price: 349 },
  { id: 'large', name: 'Large', inches: 12, price: 479 },
]

export const CRUSTS = [
  { id: 'hand-tossed', name: 'Hand-tossed', price: 0 },
  { id: 'thin', name: 'Thin & crispy', price: 20 },
  { id: 'cheese-burst', name: 'Cheese burst', price: 65 },
]

export const TOPPINGS = [
  { id: 'mushrooms', name: 'Mushrooms', price: 35 },
  { id: 'red-onions', name: 'Red onions', price: 20 },
  { id: 'black-olives', name: 'Black olives', price: 40 },
  { id: 'bell-peppers', name: 'Bell peppers', price: 30 },
  { id: 'paneer', name: 'Paneer', price: 55 },
  { id: 'jalapenos', name: 'Jalapeños', price: 30 },
  { id: 'truffle-mushrooms', name: 'Truffle mushrooms', price: 89, largeOnly: true },
  { id: 'burrata', name: 'Burrata', price: 95, largeOnly: true },
]

export const SIDES = [
  { id: 'garlic-bread', name: 'Garlic bread', price: 119 },
  { id: 'extra-dip', name: 'Extra dip', price: 29 },
  { id: 'chilled-cola', name: 'Chilled cola', price: 69 },
]

export const DIP_FLAVOURS = [
  { id: 'garlic-herb', name: 'Garlic & herb' },
  { id: 'smoky-chipotle', name: 'Smoky chipotle' },
  { id: 'creamy-ranch', name: 'Creamy ranch' },
]

export const MAX_QUANTITY = 12

export const DEFAULT_ORDER = {
  size: 'medium',
  crust: 'hand-tossed',
  toppings: [],
  sides: [],
  quantity: '1',
  dipFlavour: '',
}

const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 0,
})

export function formatPrice(price) {
  return currency.format(price)
}

export function sumPrices(items) {
  return items.reduce((total, item) => total + item.price, 0)
}

export function quoteOrder(order) {
  const size = SIZES.find(item => item.id === order.size)
  const crust = CRUSTS.find(item => item.id === order.crust)
  const toppings = TOPPINGS.filter(item => order.toppings.includes(item.id) && (!item.largeOnly || size?.id === 'large'))
  const sides = SIDES.filter(item => order.sides.includes(item.id))
  const needsDip = sides.some(item => item.id === 'extra-dip')
  const dipFlavour = needsDip ? DIP_FLAVOURS.find(item => item.id === order.dipFlavour) : undefined
  const quantity = Number(order.quantity)
  const quantityValid = Number.isInteger(quantity) && quantity >= 1 && quantity <= MAX_QUANTITY
  const unitPrice = (size?.price ?? 0) + (crust?.price ?? 0) + sumPrices(toppings)
  const total = size && crust && quantityValid ? unitPrice * quantity + sumPrices(sides) : null

  return {
    size, crust, toppings, sides, needsDip, dipFlavour, quantity,
    total,
    errors: {
      size: size ? '' : 'Choose a pizza size.',
      crust: crust ? '' : 'Choose a crust.',
      quantity: quantityValid ? '' : `Enter a whole quantity from 1 to ${MAX_QUANTITY}.`,
      dipFlavour: needsDip && !dipFlavour ? 'Choose a dip flavour.' : '',
    },
  }
}
