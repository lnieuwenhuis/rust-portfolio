use std::{
    collections::hash_map::DefaultHasher,
    fs,
    hash::{Hash, Hasher},
};

fn main() -> std::io::Result<()> {
    for (key, file) in [
        ("STYLE_VERSION", "static/css/app.css"),
        ("SCRIPT_VERSION", "static/js/lowlands.js"),
    ] {
        println!("cargo::rerun-if-changed={file}");
        let mut hash = DefaultHasher::new();
        fs::read(file)?.hash(&mut hash);
        println!("cargo::rustc-env={key}={:016x}", hash.finish());
    }
    Ok(())
}
