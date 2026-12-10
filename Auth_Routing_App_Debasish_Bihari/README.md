# Fieldwork · Multi-Page Authentication App

Assignment 8 by Debasish Bihari. Fieldwork is an order workspace built with React Router and React Context. The demo includes signup, login, logout, a protected dashboard, dynamic profiles and orders, and a counter on the About page.

## Live demo

[Open Fieldwork on GitHub Pages](https://tutedude-learnings.github.io/React/auth-routing/)

## Run locally

Use Node.js 22.12+ and run these commands from this assignment folder.

```sh
npm ci
npm run dev
```

Run `npm test` for the Jest and React Testing Library suite. To test the production build locally, run `npm run build` and then `npm run preview`.

## Try the app

- Open **Dashboard** while signed out. Create a demo account with a fictional email and an eight-character or longer password. The app returns you to the page you requested.
- From Dashboard, open **View profile** or a sample order. You can reload either URL in the same tab to check protected routing and session restoration.
- Use **Sign out** and **Log in** to try the saved demo account again. Open **About** and use the counter buttons to increment or decrement the value.
- Try an unknown route to see the 404 page.

## Implementation

`BrowserRouter` handles the six main pages and the dynamic `/profile/:userId` and `/order/:orderId` routes. The protected route wraps the dashboard, profile, and order pages and preserves the original URL during login or signup.

`AuthProvider` manages account state with React Context. Demo accounts are stored in this browser with salted password verifiers, and the active session is saved in the current tab. The sample orders are fictional.

The test suite covers counter interactions, form validation and async submission, authentication context, and redirects through protected routes.

## Screenshots

| View | Desktop | Tablet | Mobile |
| --- | --- | --- | --- |
| Home | [1440 px](screenshots/home-desktop.jpg) | [820 px](screenshots/home-tablet.jpg) | [390 px](screenshots/home-mobile.jpg) |
| Signup | [1440 px](screenshots/signup-desktop.jpg) | [820 px](screenshots/signup-tablet.jpg) | [390 px](screenshots/signup-mobile.jpg) |
| Dashboard | [1440 px](screenshots/dashboard-desktop.jpg) | [820 px](screenshots/dashboard-tablet.jpg) | [390 px](screenshots/dashboard-mobile.jpg) |
| Profile | [1440 px](screenshots/profile-desktop.jpg) | [820 px](screenshots/profile-tablet.jpg) | [390 px](screenshots/profile-mobile.jpg) |
| Order details | [1440 px](screenshots/order-desktop.jpg) | [820 px](screenshots/order-tablet.jpg) | [390 px](screenshots/order-mobile.jpg) |
| About and Counter | [1440 px](screenshots/about-desktop.jpg) | [820 px](screenshots/about-tablet.jpg) | [390 px](screenshots/about-mobile.jpg) |
