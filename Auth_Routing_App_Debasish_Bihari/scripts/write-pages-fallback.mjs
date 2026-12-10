import { writeFileSync } from 'node:fs'
import { PAGES_ROUTE_KEY } from '../src/routes/pagesLocation.js'

const [base, output] = process.argv.slice(2)
if (!output || !/^\/(?:[\w.~%-]+\/)*auth-routing\/$/.test(base ?? '') ||
    new URL(base, 'https://pages.invalid').pathname !== base) {
  throw new Error('Expected the absolute Fieldwork base path and Pages 404 output file.')
}

const site = base.slice(0, -'auth-routing/'.length)
writeFileSync(output, `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Page not found</title>
    <script>
      const base = ${JSON.stringify(base)};
      const { pathname, search, hash, origin } = window.location;
      if (pathname === base.slice(0, -1)) {
        window.location.replace(base);
      } else if (pathname.startsWith(base) && pathname !== base) {
        const entry = new URL(base, origin);
        entry.hash = new URLSearchParams({ ${JSON.stringify(PAGES_ROUTE_KEY)}: pathname + search + hash }).toString();
        window.location.replace(entry);
      }
    </script>
  </head>
  <body>
    <main>
      <h1>Page not found</h1>
      <p><a href="${site}">Back to the React demos</a></p>
    </main>
  </body>
</html>
`)
