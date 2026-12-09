# User Registration and Mario’s Pizza

Debasish Bihari’s React Forms and Validation assignment. Open **Order pizza** to build an order and **Register** to try the registration form.

## Live demo

[Open User Registration and Mario’s Pizza on GitHub Pages](https://tutedude-learnings.github.io/React/registration-pizza/)

## Run locally

Use Node.js 20.19+ or 22.12+. Run these commands from this assignment folder.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. Run `npm run build` for a production build or `npm run preview` to preview that build.

## Registration

Use fictional details. The form validates the email address, phone number, password strength, password confirmation, gender selection, and acceptance of the demo terms. Errors appear under the affected fields after interaction. The Create account button becomes available once the form is valid. After the simulated submission, the form clears the entered details and shows a confirmation.

## Pizza order

Choose a size, crust, quantity, toppings, and sides. Crust and toppings are priced per pizza. Sides are added once per order. Selecting an extra dip opens its flavour field. The live summary shows the selections and total in INR, and a valid submission creates a demo receipt. Reset restores the defaults.

## Screenshots

The `screenshots/` folder includes desktop, tablet, and mobile views of both forms.

## Image

The pizza photograph is saved at `src/assets/pizza-hero.jpg`. It was created with the built-in ImageGen tool using this prompt.

```text
Use case: photorealistic-natural
Asset type: hero photograph for an online pizza-ordering form
Primary request: editorial food photograph of one stone-baked margherita pizza with a puffy charred crust, melted mozzarella, tomato sauce and fresh basil.
Scene/backdrop: on a dark red-brown tabletop, with a folded natural-linen napkin at one edge.
Composition/framing: wide landscape, slightly overhead, pizza centered and fully visible with breathing room on each side. Keep the middle horizontal band useful for a panoramic crop.
Lighting/mood: warm natural side light, appetizing and understated.
Constraints: no words, no logo, no watermark, no people.
```
