pub mod config;
mod projects;

use anyhow::Result;
use askama::Template;
use axum::{
    Router,
    body::Bytes,
    http::{HeaderName, HeaderValue, StatusCode, header},
    response::{Html, Redirect},
    routing::get,
};
use tower_http::{
    compression::CompressionLayer,
    services::{ServeDir, ServeFile},
    set_header::SetResponseHeaderLayer,
};

use config::{CONTACT_EMAIL, Config};
use projects::{PROJECTS, Project};

const STYLE_VERSION: &str = env!("STYLE_VERSION");
const SCRIPT_VERSION: &str = env!("SCRIPT_VERSION");

#[derive(Template)]
#[template(path = "index.html")]
struct Home<'a> {
    origin: &'a str,
    projects: &'static [Project],
    email: &'static str,
}

#[derive(Template)]
#[template(path = "project_detail.html")]
struct CaseStudy<'a> {
    origin: &'a str,
    project: &'static Project,
    next: &'static Project,
    email: &'static str,
}

#[derive(Template)]
#[template(path = "not_found.html")]
struct NotFound<'a> {
    origin: &'a str,
    email: &'static str,
}

fn page(template: impl Template) -> Result<Html<Bytes>> {
    Ok(Html(template.render()?.into()))
}

pub fn app(config: &Config) -> Result<Router> {
    let origin = config.origin.as_str();
    let email = CONTACT_EMAIL;
    let home = Home {
        origin,
        projects: PROJECTS,
        email,
    };
    let mut site = Router::new().route("/", get(page(home)?));
    let mut sitemap = format!(
        r#"<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>{origin}/</loc></url>
"#
    );

    for (index, project) in PROJECTS.iter().enumerate() {
        let path = format!("/projects/{}", project.slug);
        let next = &PROJECTS[(index + 1) % PROJECTS.len()];
        site = site.route(
            &path,
            get(page(CaseStudy {
                origin,
                project,
                next,
                email,
            })?),
        );
        sitemap.push_str(&format!("  <url><loc>{origin}{path}</loc></url>\n"));
    }
    sitemap.push_str("</urlset>\n");

    let robots = if config.indexable {
        format!("User-agent: *\nAllow: /\nSitemap: {origin}/sitemap.xml\n")
    } else {
        "User-agent: *\nDisallow: /\n".into()
    };
    let assets = ServeDir::new("static")
        .with_buf_chunk_size(16 * 1024)
        .append_index_html_on_directories(false);
    let touch_icon = ServeFile::new("static/apple-touch-icon.png");
    let files = Router::new()
        .nest_service("/static", assets)
        .route_service("/favicon.ico", ServeFile::new("static/favicon.ico"))
        .route_service("/apple-touch-icon.png", touch_icon.clone())
        .route_service("/apple-touch-icon-precomposed.png", touch_icon)
        .layer(SetResponseHeaderLayer::if_not_present(
            header::CACHE_CONTROL,
            |response: &axum::http::Response<_>| {
                let status = response.status();
                (status.is_success() || status == StatusCode::NOT_MODIFIED)
                    .then(|| HeaderValue::from_static("public, max-age=3600"))
            },
        ));
    let health = (
        [(header::CONTENT_TYPE, "application/json")],
        r#"{"status":"ok"}"#,
    );
    let xml = (
        [(header::CONTENT_TYPE, "application/xml; charset=utf-8")],
        Bytes::from(sitemap),
    );
    let policy = HeaderValue::from_static(
        "default-src 'self'; base-uri 'none'; frame-ancestors 'none'; object-src 'none'; form-action 'none'",
    );
    let mut router = site
        .route("/projects/rust-portfolio", get(Redirect::permanent("/")))
        .route("/health", get(health))
        .route("/robots.txt", get(robots))
        .route("/sitemap.xml", get(xml))
        .merge(files)
        .fallback((StatusCode::NOT_FOUND, page(NotFound { origin, email })?))
        .layer(CompressionLayer::new())
        .layer(SetResponseHeaderLayer::if_not_present(
            header::CACHE_CONTROL,
            HeaderValue::from_static("public, no-cache"),
        ))
        .layer(SetResponseHeaderLayer::overriding(
            header::X_CONTENT_TYPE_OPTIONS,
            HeaderValue::from_static("nosniff"),
        ))
        .layer(SetResponseHeaderLayer::overriding(
            header::REFERRER_POLICY,
            HeaderValue::from_static("no-referrer"),
        ))
        .layer(SetResponseHeaderLayer::overriding(
            header::CONTENT_SECURITY_POLICY,
            policy,
        ));

    if !config.indexable {
        router = router.layer(SetResponseHeaderLayer::overriding(
            HeaderName::from_static("x-robots-tag"),
            HeaderValue::from_static("noindex, nofollow"),
        ));
    }
    Ok(router)
}

#[cfg(test)]
mod tests {
    use super::*;
    use axum::{
        body::{Body, to_bytes},
        http::Request,
    };
    use tower::ServiceExt;

    #[tokio::test]
    async fn health_route_returns_ok() {
        let config = Config::new(3000, "http://localhost:3000", None).unwrap();
        let response = app(&config)
            .unwrap()
            .oneshot(Request::get("/health").body(Body::empty()).unwrap())
            .await
            .unwrap();

        assert_eq!(response.status(), StatusCode::OK);
        assert_eq!(response.headers()[header::CONTENT_TYPE], "application/json");
        assert_eq!(
            to_bytes(response.into_body(), 128).await.unwrap(),
            r#"{"status":"ok"}"#
        );
    }

    #[tokio::test]
    async fn only_the_production_site_can_be_indexed() {
        for (base, environment, public) in [
            ("https://safasfly.dev/", "production", true),
            ("https://staging.safasfly.dev", "staging", false),
            ("https://safasfly.dev", "staging", false),
            ("https://preview.example", "production", false),
        ] {
            let config = Config::new(3000, base, Some(environment)).unwrap();
            let response = app(&config)
                .unwrap()
                .oneshot(Request::get("/robots.txt").body(Body::empty()).unwrap())
                .await
                .unwrap();
            assert_eq!(response.headers().contains_key("x-robots-tag"), !public);
            let rules = to_bytes(response.into_body(), 512).await.unwrap();
            let expected = if public {
                "User-agent: *\nAllow: /\nSitemap: https://safasfly.dev/sitemap.xml\n"
            } else {
                "User-agent: *\nDisallow: /\n"
            };
            assert_eq!(rules, expected);
        }
    }
}
