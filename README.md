# Lars Nieuwenhuis • safasfly.dev

A single Rust process serves the portfolio. Askama renders the pages at startup and Axum serves them on a single-threaded Tokio runtime. There is no database, sign-in or admin dashboard.

## Run locally

Use the Rust toolchain pinned in `rust-toolchain.toml`. From the repository root, run `cargo run --locked` and open <http://localhost:3000>. No configuration is required. An optional `.env` can set `PORT` and `BASE_URL`.

## Edit content

Edit the ordered project entries in `src/projects.rs`. Each slug supplies its own page at `/projects/{slug}` and an entry in `/sitemap.xml`. Keep published slugs stable. The retired Rust portfolio URL redirects home and the footer links to its source. Only add links and details cleared for publication. The contact address lives in `src/config.rs`.

## Artwork

The WebP illustrations in `static/art/` include separate wide and portrait paintings for each sky. Keep framing consistent within each set so switching the lighting preserves the horizon. The project headers use the supper, ride and vale paintings. The smaller valley images are for the homepage demo. Keep each lighting set aligned for the crossfade. The portion calculator clips a transparent square pizza illustration into slices in the browser. The fantasy valley is concept artwork.

Open `art/index.html` locally in a browser that supports folder selection. Select this checkout’s `static` directory. Save each affected preview to `static/art/` under the suggested name. The generator reads the local paintings and fonts and produces 1200 × 630 JPEGs. It makes no network requests.

DM Sans and Instrument Serif are self-hosted Latin WOFF2 assets from Fontsource 5.3.1. The original SIL Open Font Licenses are in `static/fonts/`.

The LN mark in `static/favicon.svg` also supplies the bookmark icons. When changing it, export 16, 32 and 48 px sizes into `static/favicon.ico` and an opaque 180 px square on `#151514` into `static/apple-touch-icon.png`.

The site serves the exported files directly. The drawing tools are never served, and a normal build needs no Node installation, browser or image processing service.

Browsers can reuse static files for an hour. Cargo fingerprints the stylesheet and script during the build so new versions take effect with the HTML. Use a new filename if an illustration must change immediately.

## Verify

```sh
cargo fmt --check
cargo clippy --locked --all-targets --all-features -- -D warnings
cargo test --locked
cargo build --release --locked
```

## Railway

`railway.toml` builds the release binary, runs it from the project root and checks `/health`. Keep the `static/` directory alongside `bin/`. Railway supplies `PORT`. Set `BASE_URL` to the public origin of each environment without a path. Only the canonical production origin is indexable.

The `staging` branch deploys to staging.safasfly.dev. The production service follows `main` and requires separate owner approval. Do not remove any previous database volume as part of a code rollout. A rollback to a version that uses the old editor also needs its original database, configuration and secrets.
