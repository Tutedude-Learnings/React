const orderTemplates = [
  {
    id: 'FW-1042',
    name: 'Morning brew',
    date: '2026-12-08',
    status: 'preparing',
    items: [
      { id: 'monsoon-blend', name: 'Monsoon blend', quantity: 1, price: 520 },
      { id: 'ceramic-dripper', name: 'Ceramic brew dripper', quantity: 1, price: 890 },
    ],
  },
  {
    id: 'FW-1038',
    name: 'Tea break',
    date: '2026-12-05',
    status: 'in-transit',
    items: [
      { id: 'masala-chai', name: 'Masala chai', quantity: 2, price: 280 },
      { id: 'infuser-mug', name: 'Glass infuser mug', quantity: 1, price: 460 },
    ],
  },
  {
    id: 'FW-1025',
    name: 'Desk refresh',
    date: '2026-11-27',
    status: 'delivered',
    items: [
      { id: 'desk-mat', name: 'Cork desk mat', quantity: 1, price: 750 },
      { id: 'pocket-notebook', name: 'Pocket notebook', quantity: 2, price: 180 },
    ],
  },
]

export const ORDER_STATUS_NAMES = {
  preparing: 'Preparing',
  'in-transit': 'In transit',
  delivered: 'Delivered',
}

const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
})
const orderDate = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'UTC' })

export function formatOrderPrice(amount) {
  return currency.format(amount)
}

export function formatOrderDate(date) {
  return orderDate.format(new Date(date))
}

export function getOrdersForUser(userId) {
  if (!userId) return []

  return orderTemplates.map((template) => {
    const items = template.items.map((item) => ({ ...item, total: item.quantity * item.price }))
    const total = items.reduce((amount, item) => amount + item.total, 0)
    return { ...template, userId, items, total }
  })
}
