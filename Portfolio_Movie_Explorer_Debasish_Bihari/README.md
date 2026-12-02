# Portfolio and Movie Explorer

Debasish Bihari's two mini projects for Tutedude's React Essentials assignment. The portfolio uses reusable components and skill props, and lets you switch themes, cycle through three views of the supplied portrait, show a greeting, and give likes. Movie Explorer searches a local collection of Marvel and DC films and brings your selected films together under Favourite Movies.

## Run locally

Use Node.js 20.19+ or 22.12+.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. Use the header to switch projects. Run `npm run build` to create the production files in `dist/`.

## Project source

The profile and skills are defined in `src/Portfolio.jsx`. The film catalogue is in `src/MovieExplorer.jsx`. Both projects load their images from `public/images/`.

## Screenshots

The `screenshots/` folder includes desktop, tablet, and mobile views of both projects.

## Artwork credits

The portfolio uses Debasish Bihari’s supplied portrait. The cinema banner at `public/images/cinema.webp` was generated with ImageGen from a prompt for an empty teal cinema with a projector beam and space for the heading.

Film cards use promotional artwork from the Apple TV listings.

- [Avengers: Endgame](https://tv.apple.com/us/movie/avengers-endgame/umc.cmc.4ao9tm6b6rz4sy7yj5v13ltf8)
- [The Dark Knight](https://tv.apple.com/us/movie/the-dark-knight/umc.cmc.1uf4c3neuc9yxhnjv7t4rd5wa)
- [Black Panther](https://tv.apple.com/us/movie/black-panther/umc.cmc.53u1tdqk891nlpuvdh8ne00pb)
- [Wonder Woman](https://tv.apple.com/us/movie/wonder-woman/umc.cmc.z7v0grnlsjbdd8l699lou0wq)
- [Iron Man](https://tv.apple.com/us/movie/iron-man/umc.cmc.219lnb4s678o8roez3o905h7r)
- [The Batman](https://tv.apple.com/us/movie/the-batman/umc.cmc.75o96q32hcm2kzx4ilop1ylmx)
