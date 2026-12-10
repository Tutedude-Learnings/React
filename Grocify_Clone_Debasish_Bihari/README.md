# Grocify Website

React Essentials Assignment 9 by Debasish Bihari. A responsive grocery homepage built with React, Vite, Tailwind CSS, and Framer Motion.

## Live demo

[Open Grocify on GitHub Pages](https://tutedude-learnings.github.io/React/grocify/)

## Run locally

Use Node.js 22.12 or later and run these commands from this folder.

```sh
npm ci
npm run dev
```

Run `npm run build` to create the production bundle. Run `npm run preview` to preview that bundle locally.

## Try the homepage

- Open the mobile menu to visit Home, About Us, Process, and Contact Us.
- Search for tomatoes, apples, or carrots. The results update on submission, and the submitted search text appears in the browser console.
- Use the heart and plus buttons to build a wishlist and cart. The cart shows quantities and a subtotal.
- Switch between light and dark themes. The theme, wishlist, and cart are saved in browser storage.
- Enable reduced motion in your system settings to pause the floating basket and smooth scrolling.

## Submission media

| Desktop | Tablet | Mobile |
| --- | --- | --- |
| [1440 px](screenshots/grocify-desktop.jpg) | [820 px](screenshots/grocify-tablet.jpg) | [390 px](screenshots/grocify-mobile.jpg) |

[Watch the short screen recording](grocify-demo.webm) in a browser that supports WebM.

## Artwork

The [assignment brief](https://docs.google.com/document/d/1cG268lMJjGH_PlHQF_i1ZvoZc37qqztf/edit#heading=h.jzc1di3rrd8l) names a reference video and basket asset pack. The document includes no links to those resources. The homepage uses original visuals created with the built-in ImageGen tool.

<details>
<summary>Image generation prompts</summary>

**[Basket image](src/assets/basket.png)**

Photorealistic grocery homepage hero product photography, transparent PNG cutout. A very full oval honey-colored woven wicker grocery basket with a low curved handle, overflowing with crisp green romaine and leafy herbs, red tomatoes on the vine, orange carrots with green tops, a golden bell pepper, red and green apples, a purple onion and dark grapes. Bright, naturally imperfect premium market produce, detailed straw texture, clean soft daylight from upper left, subtle warm reflective highlights, editorial grocery campaign with crisp commercial detail. Three-quarter front view at slightly above basket level. Center the complete basket, handle, and every piece of produce with even 8% breathing room, generous broad silhouette. Keep the entire basket base visible. This is a single isolated object on completely transparent alpha, no scene or background, no checkerboard baked in, no labels, no packaging, no text, no hands, no pedestal. Landscape composition, about 4:3.

**[Produce photography](src/assets/produce-triptych.png)**

Single photorealistic grocery catalog triptych bitmap for three CSS crop regions, rendered as three exactly equally wide vertical panels side by side. Straight vertical boundaries on the thirds, no gutters, no border, no writing. In LEFT third only, two glossy red orchard apples and one small apple wedge on a pastel rose cream background #f6e5d7. In CENTER third only, a small bunch of ripe tomatoes on a green vine and one cut tomato on a satin pastel peach background #f9e3d3. In RIGHT third only, a small handful of fresh orange carrots with short green tops on a gentle pale lime cream background #edf1da. Each produce group centered in its own third both vertically and horizontally, scaled to fit inside the middle 70 percent of that region leaving breathing space, completely separate with no crossing into next panel. Consistent modern studio cutout product photo, real texture, gentle daylight at upper left, subtle grounded shadows, viewed slightly above front. Clean solid colored backgrounds. Show all three groups at the same photographic scale, focus and density. Wide landscape composition, no text or logo.

</details>
