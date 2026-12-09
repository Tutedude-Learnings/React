export const SIZES = [
  { id: 'small', name: 'Small', inches: 8, price: 249 },
  { id: 'medium', name: 'Medium', inches: 10, price: 349 },
  { id: 'large', name: 'Large', inches: 12, price: 479 },
];

export const CRUSTS = [
  { id: 'hand-tossed', name: 'Hand-tossed', price: 0 },
  { id: 'thin', name: 'Thin & crispy', price: 20 },
  { id: 'cheese-burst', name: 'Cheese burst', price: 65 },
];

export const TOPPINGS = [
  { id: 'mushrooms', name: 'Mushrooms', price: 35 },
  { id: 'red-onions', name: 'Red onions', price: 20 },
  { id: 'black-olives', name: 'Black olives', price: 40 },
  { id: 'bell-peppers', name: 'Bell peppers', price: 30 },
  { id: 'paneer', name: 'Paneer', price: 55 },
  { id: 'jalapenos', name: 'Jalapeños', price: 30 },
];

export const SIDES = [
  { id: 'garlic-bread', name: 'Garlic bread', price: 119 },
  { id: 'extra-dip', name: 'Extra dip', price: 29 },
  { id: 'chilled-cola', name: 'Chilled cola', price: 69 },
];

export const DIP_FLAVOURS = [
  { id: 'garlic-herb', name: 'Garlic & herb' },
  { id: 'smoky-chipotle', name: 'Smoky chipotle' },
  { id: 'creamy-ranch', name: 'Creamy ranch' },
];

export const DEFAULT_ORDER = {
  size: 'medium',
  crust: 'hand-tossed',
  toppings: [],
  sides: [],
  quantity: '1',
  dipFlavour: '',
};

const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export function formatPrice(price) {
  return currency.format(price);
}

function priceOf(items) {
  return items.reduce((total, item) => total + item.price, 0);
}

export function quoteOrder(order) {
  const size = SIZES.find(({ id }) => id === order.size);
  const crust = CRUSTS.find(({ id }) => id === order.crust);
  const toppings = TOPPINGS.filter(({ id }) => order.toppings.includes(id));
  const sides = SIDES.filter(({ id }) => order.sides.includes(id));
  const needsDip = sides.some(({ id }) => id === 'extra-dip');
  const dipFlavour = needsDip ? DIP_FLAVOURS.find(({ id }) => id === order.dipFlavour) : undefined;
  const quantity = Number(order.quantity);
  const quantityValid = Number.isSafeInteger(quantity) && quantity >= 1;
  const pricePerPizza = (size?.price ?? 0) + (crust?.price ?? 0) + priceOf(toppings);
  const total = pricePerPizza * quantity + priceOf(sides);
  const priceValid = Number.isSafeInteger(total);

  return {
    size, crust, toppings, sides, needsDip, dipFlavour, quantity,
    total: size && crust && quantityValid && priceValid ? total : null,
    errors: {
      size: size ? '' : 'Choose a pizza size.',
      crust: crust ? '' : 'Choose a crust.',
      quantity: quantityValid
        ? (priceValid ? '' : 'Enter a smaller quantity to calculate the total.')
        : 'Enter a whole quantity of at least 1.',
      dipFlavour: needsDip && !dipFlavour ? 'Choose a dip flavour.' : '',
    },
  };
}
