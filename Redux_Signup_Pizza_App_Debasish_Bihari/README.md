# Forno Pizza · Redux Signup & Ordering

Assignment 7 by Debasish Bihari. Forno Pizza is a React and Redux Toolkit demo that takes the user from pizza customization to a local demo account and an itemized order receipt.

## Live demo

[Open Forno Pizza on GitHub Pages](https://tutedude-learnings.github.io/React/redux-signup-pizza/)

## Run locally

From this folder, run:

```sh
npm ci
npm run dev
```

For a production build, run `npm run build` followed by `npm run preview`. The build uses relative asset URLs and hash navigation, so it works from a subfolder on static hosting.

## Try the flow

- On **Menu**, choose the size, crust, toppings, sides, and quantity. Large pizzas unlock premium toppings. The preview recalculates as you edit.
- Add a configuration, then customize another pizza. **Cart** lets you change quantities, remove items, or confirm clearing the whole cart.
- Go to **Checkout** and use **Go to signup** to create a demo account. Use fictional details and a throwaway password. You can log out and log back in from **Account**.
- Return to checkout and place the demo order. The receipt shows the items and total. Successful checkout clears the cart.

## Redux structure

| Slice | Stores and actions |
| --- | --- |
| `userSlice` | Signup and login fields, field errors, pending and completed submissions, and the demo session |
| `pizzaSlice` | Configuration, size-dependent toppings, quantity, and resets |
| `cartSlice` | Cart lines, quantity changes, removals, and clearing |
| `uiSlice` | Cart confirmation, notifications, and checkout loading, error, and receipt states |

`configureStore` combines the slices, and React Redux’s `Provider` exposes the store to the app. Memoized selectors derive the configuration quote and cart totals. Submitted cart data and the demo account are persisted in browser storage. The account stores a salted password verifier, and the session is scoped to the current browser tab. The app has no backend or payment integration.

## Screenshots

| View | Desktop | Tablet | Mobile |
| --- | --- | --- | --- |
| Menu | [1440 px](screenshots/menu-desktop.jpg) | [820 px](screenshots/menu-tablet.jpg) | [390 px](screenshots/menu-mobile.jpg) |
| Signup | [1440 px](screenshots/signup-desktop.jpg) | [820 px](screenshots/signup-tablet.jpg) | [390 px](screenshots/signup-mobile.jpg) |
| Cart | [1440 px](screenshots/cart-desktop.jpg) | [820 px](screenshots/cart-tablet.jpg) | [390 px](screenshots/cart-mobile.jpg) |
| Checkout receipt | [1440 px](screenshots/checkout-desktop.jpg) | [820 px](screenshots/checkout-tablet.jpg) | [390 px](screenshots/checkout-mobile.jpg) |
