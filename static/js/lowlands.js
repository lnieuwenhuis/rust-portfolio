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
    const grid = section.querySelector(".posters");
    const views = section.querySelector(".views");
    const toggles = [...section.querySelectorAll("[data-toggle]")];
    let active;
    views.hidden = false;

    function setLayout(layout) {
        grid.classList.toggle("list", layout === "list");
        for (const view of views.children) {
            view.setAttribute("aria-pressed", String(view.dataset.layout === layout));
        }
    }
    if (history.state?.layout === "list") setLayout("list");
    for (const button of views.querySelectorAll("button")) {
        button.addEventListener("click", () => {
            const layout = button.dataset.layout;
            if (button.getAttribute("aria-pressed") === "true") return;
            const update = () => {
                setLayout(layout);
                history.replaceState({ ...history.state, layout }, "");
            };
            if (!motion.matches || !document.startViewTransition) {
                update();
                return;
            }
            grid.classList.add("switching");
            const change = document.startViewTransition(update);
            change.finished.then(() => grid.classList.remove("switching"));
        });
    }

    function choose(toggle, userInitiated = true) {
        const close = active === toggle;
        if (active) {
            active.setAttribute("aria-expanded", "false");
            document.getElementById(active.getAttribute("aria-controls")).hidden = true;
        }
        active = close ? null : toggle;
        if (userInitiated) {
            const fragment = active ? "#" + active.id : "#projects";
            history.replaceState({ ...history.state, collapsed: !active }, "", fragment);
        }
        if (!active) {
            if (userInitiated) {
                toggle.focus({ preventScroll: true });
                toggle.scrollIntoView({ block: "nearest" });
            }
            return;
        }
        const panel = document.getElementById(active.getAttribute("aria-controls"));
        active.setAttribute("aria-expanded", "true");
        panel.hidden = false;
        if (userInitiated) {
            panel.focus({ preventScroll: true });
            panel.scrollIntoView({ block: "nearest" });
        }
    }

    for (const toggle of toggles) {
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-controls", "case-" + toggle.dataset.toggle);
        toggle.addEventListener("click", (event) => {
            if (!plainClick(event)) return;
            event.preventDefault();
            choose(toggle);
        });
    }
    section.addEventListener("keydown", (event) => {
        if (event.key !== "Escape" || !active) return;
        const panel = document.getElementById(active.getAttribute("aria-controls"));
        if (panel.contains(event.target) || active.contains(event.target)) choose(active);
    });
    const linked = () => toggles.find((toggle) => "#" + toggle.id === location.hash);
    const initial = section.querySelector(".feature:not([hidden])");
    const first =
        linked() || toggles.find((t) => t.getAttribute("aria-controls") === initial?.id) || toggles[0];
    if (initial) initial.hidden = true;
    if (first && !history.state?.collapsed) choose(first, false);
    window.addEventListener("hashchange", () => {
        const target = linked();
        if (history.state?.collapsed && active) choose(active, false);
        if (target && active !== target) choose(target, false);
    });
}

// Decode the next illustration before fading it in. Keep only the latest request.
function illustration(frame, selector) {
    let current = frame.querySelector(selector);
    const area = frame.closest(".hero, .valley");
    const warning = document.createElement("span");
    warning.setAttribute("role", "status");
    warning.className = "art-error";
    let timer;
    let latest = 0;
    return async (url, alt, small) => {
        const id = ++latest;
        const next = current.cloneNode(false);
        next.loading = "eager";
        if (small) next.srcset = small + " 960w, " + url + " 1920w";
        next.src = url;
        next.alt = alt;
        try {
            await next.decode();
        } catch {
            if (id === latest) {
                clearTimeout(timer);
                area.append(warning);
                warning.textContent = "The illustration couldn’t load. Try again.";
                timer = setTimeout(() => warning.remove(), 4200);
            }
            return false;
        }
        if (id !== latest) return false;
        warning.remove();
        next.classList.add("incoming");
        current.after(next);
        const previous = current;
        previous.alt = "";
        current = next;
        const animations = next.getAnimations();
        Promise.allSettled(animations.map((a) => a.finished)).then(() => previous.remove());
        return true;
    };
}

function setupSky(button) {
    const frame = document.querySelector(".landscape");
    const paint = illustration(frame, ".setting");
    const times = ["dusk", "night", "dawn"];
    const sails = frame.querySelector(".sails");
    let index = 0;
    let turn;
    motion.addEventListener("change", () => turn?.cancel());
    button.hidden = false;
    async function setSky(next, remember) {
        if (button.getAttribute("aria-busy") === "true") return;
        button.setAttribute("aria-busy", "true");
        const time = times[next];
        const src = "/static/art/lowlands-" + time;
        const ready = await paint(src + ".webp", "", src + "-small.webp");
        button.removeAttribute("aria-busy");
        if (!ready) return;
        index = next;
        button.querySelector("span").textContent = time[0].toUpperCase() + time.slice(1);
        button.querySelector("use").setAttribute("href", "/static/icons.svg#" + time);
        button.setAttribute(
            "aria-label",
            "Change the sky from " + time + " to " + times[(index + 1) % times.length],
        );
        if (!remember) return;
        history.replaceState({ ...history.state, sky: time }, "");
        if (motion.matches && turn?.playState !== "running") {
            turn = sails.animate([{ rotate: "0deg" }, { rotate: "90deg" }], {
                duration: 4200,
                easing: "cubic-bezier(.25,.36,.25,1)",
            });
        }
    }
    const saved = times.indexOf(history.state?.sky);
    if (saved > 0) setSky(saved, false);
    button.addEventListener("click", () => setSky((index + 1) % times.length, true));
}

function setupValley(valley) {
    const paint = illustration(valley, ".art img");
    const choices = valley.querySelector(".times");
    choices.hidden = false;
    for (const button of choices.children) {
        button.addEventListener("click", async () => {
            const time = button.dataset.time;
            const suffix = time === "dusk" ? "" : "-" + time;
            const ready = await paint(
                "/static/art/aether" + suffix + ".webp",
                "An illustrated castle in the valley at " + time,
            );
            if (!ready) return;
            for (const option of choices.children)
                option.setAttribute("aria-pressed", String(option === button));
        });
    }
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
        ctx.setTransform(2, 0, 0, 2, 290, 308);
        ctx.clearRect(-145, -154, 305, 305);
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
            ctx.drawImage(pie, -145, -154, 305, 305);
            if (!active) {
                ctx.globalCompositeOperation = "source-atop";
                ctx.fillStyle = "#24171158";
                ctx.fillRect(-145, -154, 305, 305);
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
                const x = ((event.clientX - rect.left) * 305) / rect.width - 145;
                const y = ((event.clientY - rect.top) * 305) / rect.height - 154;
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

setupDialogs();
document.querySelectorAll("[data-copy]").forEach(setupCopy);
document.querySelectorAll(".work").forEach(setupGallery);
document.querySelectorAll(".sky").forEach(setupSky);
document.querySelectorAll(".valley").forEach(setupValley);
document.querySelectorAll(".pizza").forEach(setupPizza);
document.querySelectorAll(".quiz").forEach(setupQuestion);
// Wait for one styled frame so a late stylesheet can't animate from browser defaults.
requestAnimationFrame(() =>
    requestAnimationFrame(() => document.documentElement.classList.add("interactive")),
);
