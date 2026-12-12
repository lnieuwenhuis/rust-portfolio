use std::env;

use anyhow::{Context, Result, ensure};
use url::Url;

pub const CONTACT_EMAIL: &str = "lnieuwenhuis48@icloud.com";

pub struct Config {
    pub port: u16,
    pub origin: String,
    pub indexable: bool,
}

impl Config {
    pub fn from_env() -> Result<Self> {
        let port = env::var("PORT")
            .unwrap_or_else(|_| "3000".into())
            .parse()
            .context("PORT must be a TCP port")?;
        let base = env::var("BASE_URL").unwrap_or_else(|_| format!("http://localhost:{port}"));
        let environment = env::var("RAILWAY_ENVIRONMENT_NAME")
            .or_else(|_| env::var("RAILWAY_ENVIRONMENT"))
            .ok();
        Self::new(port, &base, environment.as_deref())
    }

    pub fn new(port: u16, base: &str, environment: Option<&str>) -> Result<Self> {
        let url = Url::parse(base).context("BASE_URL must be an absolute URL")?;
        ensure!(
            matches!(url.scheme(), "http" | "https")
                && url.host().is_some()
                && url.username().is_empty()
                && url.password().is_none()
                && url.path() == "/"
                && url.query().is_none()
                && url.fragment().is_none(),
            "BASE_URL must be an HTTP(S) origin without credentials, path, query or fragment"
        );
        let origin = url.origin().ascii_serialization();
        let indexable =
            origin == "https://safasfly.dev" && environment.is_none_or(|name| name == "production");
        Ok(Self {
            port,
            origin,
            indexable,
        })
    }
}
