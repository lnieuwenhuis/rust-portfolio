# Lars Nieuwenhuis • safasfly.dev

A single Rust process serves the portfolio. Askama renders the pages at startup and Axum serves them on a single-threaded Tokio runtime. There is no database, sign-in or admin dashboard.

## Run locally

Use the Rust toolchain pinned in `rust-toolchain.toml`. From the repository root, run `cargo run --locked` and open <http://localhost:3000>. No configuration is required. An optional `.env` can set `PORT` and `BASE_URL`.

## Edit content

Edit the ordered project entries in `src/projects.rs`. Each slug supplies its own page at `/projects/{slug}` and an entry in `/sitemap.xml`. Keep published slugs stable. Only add links and details cleared for publication. The contact address lives in `src/config.rs`.

## Artwork

Open `art/index.html` locally in a browser with WebP export support. The seeded drawings in `art/` generate the landscapes, prints, pizza, shared grain texture and social previews. Download the affected files into `static/art/` under their original names. The main mill’s sails are a separate SVG so they can turn without redrawing the landscape. Social previews bake the sails and grain into each JPEG. Their typography uses the local Georgia face.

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
