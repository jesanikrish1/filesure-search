# FileSure Company Search

A responsive, client-side directory for the 600 fictional Indian companies supplied with the assignment. Search by current name, previous name or company number, including partial names and spelling variations.

## Run locally

Use Node.js 24 and pnpm 11.25.0. In PowerShell, from this directory

```powershell
node --version
# If pnpm is not installed
npm.cmd install --global pnpm@11.25.0
pnpm.cmd install --frozen-lockfile --store-dir .pnpm-store
pnpm.cmd test
pnpm.cmd run build
pnpm.cmd run dev
```

Open the local URL printed by Vite. Use `Ctrl+C` to stop the server. To serve the production build locally, run `pnpm.cmd run preview`.

## How it works

- `src/data/companies.csv` is the supplied dataset. `csv.ts` parses quoted fields and validates required values and unique company numbers. `companies.ts` loads it through Vite.
- `src/search/companySearch.ts` normalizes case, punctuation and common legal abbreviations. It ranks exact company numbers, current names and old names first. When exact matches exist, it returns all of them and omits fuzzy suggestions. Otherwise it combines partial matches with Fuse.js name matching.
- `src/App.tsx` owns query, filters and pagination. Components and responsive CSS live in `src/components` and `src/styles.css`.
- `tests/search.test.ts` uses the real CSV and Node's test runner. Tests cover duplicates, old names, identifiers, typos, filters and unusual input.

Company numbers are the unique keys. The dataset contains 424 distinct current names and 132 duplicate-name groups, so every card includes the number, state, status, incorporation date and paid-up capital. All filter options come from the CSV.

The app is static because the dataset is small enough to search in the browser. This keeps deployment simple and makes filtering immediate. A larger or frequently updated directory would benefit from a server-side index and paginated API. Searches longer than 256 characters are rejected with a helpful message.

## Deploy

Push this directory as the root of a public GitHub repository. Import the repository into Vercel, select the Vite preset and use `pnpm run build` as the build command and `dist` as the output directory. Choose Node.js 24 if prompted. The generated production URL should open in a signed-out browser.

See [Vercel's Vite guide](https://vercel.com/docs/frameworks/frontend/vite) and [build settings](https://vercel.com/docs/builds/configure-a-build). No environment variables or backend services are required.

## Submission checklist

- Add the public repository and production URL to your submission.
- Export actual, unedited AI chats as Markdown into `ai-chats/`. Check that the exports include your prompts.
- Record the five-minute walkthrough using `DEMO.md` as a guide and include its link.
- Verify the production URL in a signed-out browser and test search on a phone.
