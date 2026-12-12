use std::net::Ipv4Addr;

use lars_portfolio::{app, config::Config};
use tokio::{net::TcpListener, runtime::Builder, signal};

fn main() -> anyhow::Result<()> {
    // Bound the file workers that ServeDir uses for concurrent artwork requests.
    Builder::new_current_thread()
        .max_blocking_threads(2)
        .enable_all()
        .build()?
        .block_on(serve())
}

async fn serve() -> anyhow::Result<()> {
    match dotenvy::dotenv() {
        Ok(_) => {}
        Err(error) if error.not_found() => {}
        Err(error) => return Err(error.into()),
    }

    let config = Config::from_env()?;
    let router = app(&config)?;
    let listener = TcpListener::bind((Ipv4Addr::UNSPECIFIED, config.port)).await?;
    println!("Portfolio listening on {}", listener.local_addr()?);
    axum::serve(listener, router)
        .with_graceful_shutdown(shutdown_signal())
        .await?;
    Ok(())
}

async fn shutdown_signal() {
    #[cfg(unix)]
    let terminate = async {
        signal::unix::signal(signal::unix::SignalKind::terminate())
            .expect("install SIGTERM handler")
            .recv()
            .await;
    };
    #[cfg(not(unix))]
    let terminate = std::future::pending::<()>();

    tokio::select! {
        result = signal::ctrl_c() => result.expect("install Ctrl+C handler"),
        _ = terminate => {}
    }
}
