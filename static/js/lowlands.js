const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
const plainClick = (event) =>
    event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

function setupDialogs() {
    const about = document.querySelector("#bio");
    if (!about.showModal) return;
    about.append(document.querySelector("#about"));

    for (const link of document.querySelectorAll("[data-open]")) {
        const dialog = document.getElementById(link.dataset.open);
        link.setAttribute("aria-haspopup", "dialog");
        link.addEventListener("click", (event) => {
            if (!plainClick(event)) return;
            event.preventDefault();
            dialog.showModal();
        });
        dialog.querySelector(".dismiss").addEventListener("click", () => dialog.close());
        dialog.addEventListener("click", (event) => {
            if (event.target !== dialog) return;
            const rect = dialog.getBoundingClientRect();
            if (
                event.clientX < rect.left ||
                event.clientX > rect.right ||
                event.clientY < rect.top ||
                event.clientY > rect.bottom
            )
                dialog.close();
        });
    }
    const bioLinked = () => ["#about", "#stack"].includes(location.hash);
    function syncBio() {
        if (bioLinked() && !about.open) about.showModal();
        if (!bioLinked() && about.open) about.close();
    }
    about.addEventListener("close", () => {
        if (bioLinked()) history.replaceState(history.state, "", location.pathname + location.search);
    });
    window.addEventListener("hashchange", syncBio);
    syncBio();
}

function setupCopy(button) {
    if (!navigator.clipboard?.writeText) return;
    const message = button.nextElementSibling;
    const icon = button.querySelector("use");
    let timer;
    button.hidden = false;
    button.addEventListener("click", async () => {
        clearTimeout(timer);
        try {
            await navigator.clipboard.writeText(button.dataset.copy);
            message.textContent = "Email copied";
            icon.setAttribute("href", "/static/icons.svg#check");
        } catch {
            message.textContent = "Select the address to copy it";
        }
        timer = setTimeout(() => {
            message.textContent = "";
            icon.setAttribute("href", "/static/icons.svg#copy");
        }, 2400);
    });
}

function setupGallery(section) {
    const views = section.querySelector(".views");
    function setLayout(layout) {
        section.classList.toggle("list", layout === "list");
        for (const button of views.children) {
            button.setAttribute("aria-pressed", String(button.dataset.layout === layout));
        }
    }
    views.hidden = false;
    for (const button of views.children) {
        button.addEventListener("click", () => {
            if (button.getAttribute("aria-pressed") === "true") return;
            const layout = button.dataset.layout;
            const update = () => {
                setLayout(layout);
                history.replaceState({ ...history.state, layout }, "");
            };
            if (motion.matches && document.startViewTransition) document.startViewTransition(update);
            else update();
        });
    }
    return setLayout;
}

// Decode the next illustration before fading it in. Keep only the latest request.
function illustration(frame) {
    let current = frame.querySelector("picture");
    const area = frame.closest(".hero, .valley");
    const warning = document.createElement("span");
    warning.setAttribute("role", "status");
    warning.className = "art-error";
    let timer;
    let latest = 0;
    return async (alternative, alt, url) => {
        const id = ++latest;
        const next = current.cloneNode(false);
        const image = document.createElement("img");
        const source = current.querySelector("source").cloneNode(false);
        source.srcset = alternative + ".webp";
        image.className = current.querySelector("img").className;
        next.append(source, image);
        next.hidden = true;
        current.after(next);
        image.alt = alt;
        image.src = url + ".webp";
        try {
            await image.decode();
        } catch {
            next.remove();
            if (id === latest) {
                clearTimeout(timer);
                area.append(warning);
                warning.textContent = "The illustration couldn’t load. Try again.";
                timer = setTimeout(() => warning.remove(), 4200);
            }
            return false;
        }
        if (id !== latest) {
            next.remove();
            return false;
        }
        warning.remove();
        next.classList.add("incoming");
        next.hidden = false;
        const previous = current;
        previous.setAttribute("aria-hidden", "true");
        current = next;
        const animations = next.getAnimations();
        Promise.allSettled(animations.map((a) => a.finished)).then(() => previous.remove());
        return true;
    };
}

function setupSky(controls) {
    const frame = document.querySelector(".landscape");
    const paint = illustration(frame);
    const buttons = [...controls.querySelectorAll("button")];
    controls.hidden = false;
    const dusk = controls.querySelector('[data-sky="dusk"]');
    let active = dusk;
    let pending;
    async function setSky(button) {
        if (button === active && !pending) return;
        const time = button.dataset.sky;
        const src = "/static/art/polder-" + time;
        const request = paint(src + "-portrait", "", src);
        pending = request;
        const ready = await request;
        if (request !== pending) return;
        pending = null;
        if (!ready) {
            frame.querySelector("picture").hidden = false;
            history.replaceState({ ...history.state, sky: active.dataset.sky }, "");
            return;
        }
        active = button;
        document.documentElement.dataset.sky = time;
        document.querySelector('meta[name="theme-color"]').content = {
            dawn: "#a7ceee",
            dusk: "#141113",
            night: "#080817",
        }[time];
        for (const option of buttons) option.setAttribute("aria-pressed", String(option === button));
        history.replaceState({ ...history.state, sky: time }, "");
    }
    for (const button of buttons) {
        button.addEventListener("click", () => setSky(button));
    }
    const option = (time) => buttons.find((button) => button.dataset.sky === time) || dusk;
    if (option(history.state?.sky) !== dusk) frame.querySelector("picture").hidden = true;
    else frame.querySelector("img").loading = "eager";
    return (time) => setSky(option(time));
}

function setupHome(section) {
    const setLayout = setupGallery(section);
    const setSky = setupSky(document.querySelector(".sky"));
    function restore() {
        if (!history.state) {
            // New anchor entries inherit the visible preferences.
            history.replaceState(
                {
                    sky: document.documentElement.dataset.sky || "dusk",
                    layout: section.classList.contains("list") ? "list" : "gallery",
                },
                "",
            );
        }
        setLayout(history.state.layout === "list" ? "list" : "gallery");
        setSky(history.state.sky);
    }
    restore();
    window.addEventListener("popstate", restore);
}

function setupValley(valley) {
    const paint = illustration(valley.querySelector(".art"));
    const choices = valley.querySelector(".times");
    const panoramic = valley.classList.contains("opening");
    let manual = false;
    let pending;
    async function show(time) {
        if (!pending && choices.querySelector('[aria-pressed="true"]').dataset.time === time) return;
        const request = paint(
            "/static/art/valley-" + time + (panoramic ? "" : "-small"),
            "An illustrated castle in the valley at " + time,
            "/static/art/" + (panoramic ? "vale-" : "valley-") + time,
        );
        pending = request;
        const ready = await request;
        if (pending !== request) return;
        pending = null;
        if (!ready) return;
        for (const option of choices.children)
            option.setAttribute("aria-pressed", String(option.dataset.time === time));
    }
    choices.hidden = false;
    for (const button of choices.children) {
        button.addEventListener("click", () => {
            manual = true;
            show(button.dataset.time);
        });
    }
    let automatic = "night";
    return (progress) => {
        const time = progress > 0.16 ? "dawn" : "night";
        if (manual || time === automatic) return;
        automatic = time;
        show(time);
    };
}

function setupOpening(opening) {
    const art = opening.querySelector(".art");
    // Continue the painting behind the title using the same decoded mobile source.
    function texture(image) {
        if (image.parentElement && image.currentSrc)
            image.parentElement.style.setProperty("--texture", 'url("' + image.currentSrc + '")');
    }
    art.addEventListener("load", (event) => texture(event.target), true);
    const image = art.querySelector("img");
    if (image?.complete) texture(image);
    const threads = art.querySelector(".filaments");
    const light = opening.classList.contains("valley") ? setupValley(opening) : null;
    let frame;
    function draw() {
        frame = null;
        const { top, height } = opening.getBoundingClientRect();
        const progress = Math.max(0, Math.min(1, -top / height));
        art.style.transform = "scale(" + (1 + progress * 0.12) + ")";
        threads?.style.setProperty("--drift", progress * 18 + "deg");
        light?.(progress);
    }
    function schedule() {
        if (!frame) frame = requestAnimationFrame(draw);
    }
    function sync() {
        if (motion.matches) {
            addEventListener("scroll", schedule, { passive: true });
            addEventListener("resize", schedule);
            schedule();
        } else {
            removeEventListener("scroll", schedule);
            removeEventListener("resize", schedule);
            cancelAnimationFrame(frame);
            frame = null;
            art.style.removeProperty("transform");
            threads?.style.removeProperty("--drift");
        }
    }
    motion.addEventListener("change", sync);
    sync();
}

// The pie texture is shared across all cuts. Only the chosen wedge moves.
function setupPizza(sample) {
    const canvas = sample.querySelector("canvas");
    const ctx = canvas.getContext("2d");
    const pie = sample.querySelector("img");
    const label = sample.querySelector(".slices");
    const amount = sample.querySelector("output");
    const energy = Number(sample.dataset.kcal);
    const buttons = sample.querySelectorAll("[data-step]");
    const pick = sample.querySelector(".pick");
    let count = 6;
    let animation;
    let selectedAngle = -0.46;

    function draw(distance) {
        const step = (Math.PI * 2) / count;
        ctx.setTransform(2, 0, 0, 2, 305, 305);
        ctx.clearRect(-153, -153, 306, 306);
        for (let i = 1; i <= count; i++) {
            const middle = selectedAngle + i * step;
            const active = i === count;
            const offset = active ? distance : 3;
            ctx.save();
            ctx.translate(offset * Math.cos(middle), offset * Math.sin(middle));
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.arc(0, 0, 148, middle - step / 2 + 0.011, middle + step / 2 - 0.011);
            ctx.closePath();
            ctx.clip();
            ctx.drawImage(pie, -132, -132, 264, 264);
            if (!active) {
                ctx.globalCompositeOperation = "source-atop";
                ctx.fillStyle = "#24171139";
                ctx.fillRect(-132, -132, 264, 264);
            }
            ctx.restore();
        }
    }

    function reveal() {
        if (pick.hidden) return;
        cancelAnimationFrame(animation);
        if (!motion.matches) {
            draw(19);
            return;
        }
        const start = performance.now();
        function step(now) {
            const elapsed = Math.max(0, Math.min(1, (now - start) / 270));
            draw(19 - 16 * (1 - elapsed) ** 3);
            if (elapsed < 1) animation = requestAnimationFrame(step);
        }
        animation = requestAnimationFrame(step);
    }

    function showArtwork() {
        if (!pie.naturalWidth) {
            sample.querySelector(".pie").hidden = true;
            return;
        }
        if (!ctx) return;
        draw(19);
        pick.hidden = false;
        pie.hidden = true;
        pick.addEventListener("click", (event) => {
            const step = (Math.PI * 2) / count;
            if (event.detail === 0) {
                selectedAngle += step;
            } else {
                const rect = canvas.getBoundingClientRect();
                const x = ((event.clientX - rect.left) * 305) / rect.width - 152.5;
                const y = ((event.clientY - rect.top) * 305) / rect.height - 152.5;
                if (Math.hypot(x, y) > 143) return;
                selectedAngle += Math.round((Math.atan2(y, x) - selectedAngle) / step) * step;
            }
            reveal();
        });
    }
    for (const button of buttons) {
        button.hidden = false;
        button.addEventListener("click", () => {
            count = Math.max(2, Math.min(12, count + Number(button.dataset.step)));
            const perSlice = Math.round(energy / count);
            label.textContent = count + " slices";
            amount.querySelector("b").textContent = perSlice;
            amount.setAttribute("aria-label", count + " slices, " + perSlice + " kilocalories per slice");
            buttons[0].disabled = count === 2;
            buttons[1].disabled = count === 12;
            reveal();
        });
    }
    if (pie.complete) showArtwork();
    else {
        pie.addEventListener("load", showArtwork, { once: true });
        pie.addEventListener("error", showArtwork, { once: true });
    }
}

function setupQuestion(sample) {
    const answers = sample.querySelector(".answers");
    const status = sample.querySelector(".result");
    const retry = sample.querySelector(".retry");
    const sign = sample.querySelector(".sign");
    const progress = sample.querySelector(".progress");
    const rounds = [
        ["bike", sign.getAttribute("aria-label"), "Cyclists. Look for the frame and pedals."],
        [
            "tram",
            "A carriage with a roof connection and a pair of rails",
            "Trams. The diamond on top connects to an overhead wire.",
        ],
        ["walk", "A figure striding forward on two legs", "Pedestrians. The figure is on foot."],
    ];
    let index = 0;
    let score = 0;
    function present() {
        const [symbol, description] = rounds[index];
        for (const shape of sign.querySelectorAll("[data-symbol]")) {
            shape.toggleAttribute("hidden", shape.dataset.symbol !== symbol);
        }
        sign.setAttribute("aria-label", description);
        progress.textContent = "Practice " + (index + 1) + " of " + rounds.length;
        status.textContent = "";
        retry.hidden = true;
        answers.inert = false;
        answers.setAttribute("role", "group");
        answers.setAttribute("aria-label", progress.textContent + ". What’s crossing here? " + description);
    }
    answers.hidden = false;
    present();
    for (const choice of answers.children) {
        choice.addEventListener("click", () => {
            const [symbol, , explanation] = rounds[index];
            const correct = choice.dataset.answer === symbol;
            if (correct) score++;
            const last = index === rounds.length - 1;
            status.textContent = (correct ? "Correct! " : "Not quite. ") + explanation;
            if (last) status.textContent += " " + score + " of " + rounds.length + " correct.";
            answers.inert = true;
            retry.querySelector("span").textContent = last ? "Try again" : "Next sign";
            retry.hidden = false;
            retry.focus({ preventScroll: true });
        });
    }
    retry.addEventListener("click", () => {
        index = (index + 1) % rounds.length;
        if (index === 0) score = 0;
        present();
        answers.firstElementChild.focus({ preventScroll: true });
    });
}

function setupMentions(tree) {
    const composer = tree.querySelector(".mention");
    const output = composer.querySelector("output");
    const clear = composer.querySelector("button");
    const options = tree.querySelectorAll("li button");
    let selected;
    function choose(option) {
        selected?.setAttribute("aria-pressed", "false");
        selected = option;
        selected?.setAttribute("aria-pressed", "true");
        output.value = selected ? selected.querySelector("span").textContent : output.defaultValue;
        clear.hidden = !selected;
    }
    for (const option of options) {
        option.disabled = false;
        option.setAttribute("aria-pressed", "false");
        option.addEventListener("click", () => choose(option === selected ? null : option));
    }
    clear.addEventListener("click", () => {
        const group = selected.closest("details");
        (group.open ? selected : group.querySelector("summary")).focus({ preventScroll: true });
        choose(null);
    });
    composer.hidden = false;
}

setupDialogs();
document.querySelectorAll("[data-copy]").forEach(setupCopy);
document.querySelectorAll(".work").forEach(setupHome);
document.querySelectorAll(".sample.valley").forEach(setupValley);
document.querySelectorAll(".opening").forEach(setupOpening);
document.querySelectorAll(".pizza").forEach(setupPizza);
document.querySelectorAll(".quiz").forEach(setupQuestion);
document.querySelectorAll(".tree").forEach(setupMentions);
// Wait for one styled frame so a late stylesheet can't animate from browser defaults.
requestAnimationFrame(() =>
    requestAnimationFrame(() => document.documentElement.classList.add("interactive")),
);
