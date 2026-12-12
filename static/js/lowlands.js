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
    function openBioLink() {
        if (["#about", "#stack"].includes(location.hash) && !about.open) about.showModal();
    }
    window.addEventListener("hashchange", openBioLink);
    openBioLink();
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

    for (const button of views.querySelectorAll("button")) {
        button.addEventListener("click", () => {
            grid.classList.toggle("list", button.dataset.layout === "list");
            for (const view of views.children) view.setAttribute("aria-pressed", String(view === button));
        });
    }

    function choose(toggle, userInitiated = true) {
        const close = active === toggle;
        if (active) {
            active.setAttribute("aria-expanded", "false");
            document.getElementById(active.getAttribute("aria-controls")).hidden = true;
        }
        active = close ? null : toggle;
        if (!active) {
            toggle.focus({ preventScroll: true });
            toggle.scrollIntoView({ block: "nearest" });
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
    const first = linked() || toggles.find((t) => t.dataset.toggle === "macro-tracker") || toggles[0];
    if (first) choose(first, false);
    window.addEventListener("hashchange", () => {
        const target = linked();
        if (target && active !== target) choose(target, false);
    });
}

// Decode the next illustration before fading it in. Keep only the latest request.
function illustration(frame, selector) {
    let current = frame.querySelector(selector);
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
            if (id === latest) frame.dispatchEvent(new Event("illustrationerror", { bubbles: true }));
            return false;
        }
        if (id !== latest) return false;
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
    button.hidden = false;
    button.addEventListener("click", async () => {
        if (button.getAttribute("aria-busy") === "true") return;
        button.setAttribute("aria-busy", "true");
        const next = (index + 1) % times.length;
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
        if (motion.matches) {
            sails.animate([{ rotate: "0deg" }, { rotate: "90deg" }], {
                duration: 4200,
                easing: "cubic-bezier(.25,.36,.25,1)",
            });
        }
    });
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
    if (!ctx) return;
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

    function initialize() {
        draw(19);
        pick.hidden = false;
        pie.hidden = true;
        for (const button of buttons) {
            button.hidden = false;
            button.addEventListener("click", () => {
                const change = Number(button.dataset.step);
                count = Math.max(2, Math.min(12, count + change));
                label.textContent = count + " slices";
                amount.querySelector("b").textContent = Math.round(energy / count);
                amount.setAttribute(
                    "aria-label",
                    count + " slices, " + Math.round(energy / count) + " kilocalories per slice",
                );
                buttons[0].disabled = count === 2;
                buttons[1].disabled = count === 12;
                reveal();
            });
        }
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
    if (pie.complete && pie.naturalWidth) initialize();
    else pie.addEventListener("load", initialize, { once: true });
}

function setupQuestion(sample) {
    const answers = sample.querySelector(".answers");
    const status = sample.querySelector(".result");
    const retry = sample.querySelector(".retry");
    answers.hidden = false;
    for (const choice of answers.children) {
        choice.addEventListener("click", () => {
            status.textContent = choice.dataset.answer
                ? "Correct. It’s a bicycle."
                : "Look at the pedals. It’s a bicycle.";
            answers.hidden = true;
            retry.hidden = false;
            retry.focus({ preventScroll: true });
        });
    }
    retry.addEventListener("click", () => {
        retry.hidden = true;
        status.textContent = "";
        answers.hidden = false;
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
document.addEventListener("illustrationerror", (event) => {
    const area = event.target.closest(".hero, .valley");
    const status = area.querySelector("[role=status]") || document.createElement("span");
    status.setAttribute("role", "status");
    status.className = "art-error";
    status.textContent = "The illustration couldn’t load. Try again.";
    area.append(status);
    setTimeout(() => status.remove(), 4200);
});
