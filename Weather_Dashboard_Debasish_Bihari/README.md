# Weather Dashboard

A React dashboard for Tutedude’s Side-Effect Management assignment. It opens with current conditions for Kolkata and shows temperature, weather condition, feels-like temperature, humidity, and wind speed for the city you search for.

## Live demo

[Open Weather Dashboard on GitHub Pages](https://tutedude-learnings.github.io/React/weather-dashboard/)

## Run locally

Use Node.js 20.19+ or 22.12+.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. Enter a city and select **Get Weather** or press Enter. Run `npm run build` to create the production files in `dist/`.

## Fetching weather

`src/useWeather.js` runs the weather request on mount and when the selected city changes. It cancels superseded requests with `AbortController` and keeps loading, success, and error states separate. `src/weatherApi.js` resolves the city to coordinates and retrieves current conditions.

A separate effect updates the browser tab title when a city resolves.

An internet connection is needed for live weather. The non-commercial Open-Meteo endpoints used here require no API key. Weather data comes from [Open-Meteo](https://open-meteo.com/) and location data comes from [GeoNames](https://www.geonames.org/).

## Screenshots

The `screenshots/` folder includes desktop, tablet, and mobile views with live data. The decorative sky image was generated with ImageGen using a prompt for a misty river valley, indigo ridges, and an opening of azure light on the right.
