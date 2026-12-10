# Shopify Favicon Changer

A Chrome extension that changes the favicon of Shopify pages, so that you can tell tabs apart by color.

| Setting             | Page                                             |
| ------------------- | ------------------------------------------------ |
| Shopify Partners    | `https://partners.shopify.com/*`                 |
| Shopify Dev         | `https://shopify.dev/*`                          |
| Store Admin Default | `https://admin.shopify.com/*`                    |
| Stores              | `https://admin.shopify.com/store/<name>` by name |

`DEFAULT` keeps the original favicon.

## Install

1. Download `shopify-favicon-changer.zip` from [Releases](https://github.com/nametake/shopify-favicon-changer/releases) and unzip it.
2. Open `chrome://extensions` and turn on "Developer mode".
3. Click "Load unpacked" and choose the unzipped directory.
4. Reload the Shopify tabs that were already open.

## Development

Requires Node.js 24 or later and pnpm.

```sh
pnpm install
pnpm dev   # load dist/ with "Load unpacked"
pnpm test
pnpm lint
pnpm build
```

### Adding an icon

1. Put a PNG in `src/assets/`.
2. Add its type to `src/types.ts`.
3. Map the type to the PNG in `src/icons.ts`.

### Releasing

Push a tag such as `v1.2.0`.
GitHub Actions builds the extension and attaches the zip to the release.
