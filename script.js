const root = document.documentElement;
const cards = document.querySelectorAll(".card");
const navLinks = document.querySelectorAll(".menu a[href^='#']");
const topButton = document.querySelector(".top-button");
const videos = document.querySelectorAll("video");
const featuredVideo = document.querySelector("#featuredVideo");
const featuredVideoTitle = document.querySelector("#featuredVideoTitle");
const videoChoices = document.querySelectorAll(".video-choice");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function buildAtmosphere() {
    const ambientGrid = document.createElement("div");
    const cursorGlow = document.createElement("div");
    const particleField = document.createElement("div");

    ambientGrid.className = "ambient-grid";
    cursorGlow.className = "cursor-glow";
    particleField.className = "particle-field";

    document.body.prepend(particleField);
    document.body.prepend(cursorGlow);
    document.body.prepend(ambientGrid);

    if (reduceMotion) return;

    for (let i = 0; i < 42; i += 1) {
        const particle = document.createElement("span");
        particle.className = "particle";
        particle.style.left = `${Math.random() * 100}%`;
        particle.style.setProperty("--particle-speed", `${10 + Math.random() * 16}s`);
        particle.style.setProperty("--particle-drift", `${-80 + Math.random() * 160}px`);
        particle.style.animationDelay = `${Math.random() * -20}s`;
        particle.style.opacity = `${0.25 + Math.random() * 0.65}`;
        particleField.appendChild(particle);
    }
}

function updateProgress() {
    const scrollTop = window.scrollY;
    const maxScroll = document.body.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? (scrollTop / maxScroll) * 100 : 0;
    root.style.setProperty("--scroll-progress", `${Math.min(progress, 100)}%`);
    topButton?.classList.toggle("is-visible", scrollTop > 520);
}

function updateMousePosition(event) {
    const x = `${event.clientX}px`;
    const y = `${event.clientY}px`;
    root.style.setProperty("--mouse-x", x);
    root.style.setProperty("--mouse-y", y);
}

function attachTiltEffect() {
    if (reduceMotion) return;

    cards.forEach((card) => {
        card.addEventListener("mousemove", (event) => {
            const rect = card.getBoundingClientRect();
            const x = event.clientX - rect.left;
            const y = event.clientY - rect.top;
            const rotateY = ((x / rect.width) - 0.5) * 5;
            const rotateX = ((0.5 - (y / rect.height)) * 5);

            card.classList.add("is-tilting");
            card.style.transform = `translateY(0) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
            card.style.setProperty("--tilt-x", `${x}px`);
            card.style.setProperty("--tilt-y", `${y}px`);
        });

        card.addEventListener("mouseleave", () => {
            card.classList.remove("is-tilting");
            card.style.transform = "";
        });
    });
}

function enhanceVideos() {
    videos.forEach((video) => {
        const box = video.closest(".video-box") || video.closest(".video-stage");

        video.addEventListener("play", () => {
            videos.forEach((otherVideo) => {
                if (otherVideo !== video) otherVideo.pause();
            });
            box?.classList.add("is-playing");
        });

        video.addEventListener("pause", () => {
            box?.classList.remove("is-playing");
        });

        video.addEventListener("ended", () => {
            box?.classList.remove("is-playing");
        });
    });

    videoChoices.forEach((choice) => {
        choice.addEventListener("click", () => {
            if (!featuredVideo || !featuredVideoTitle) return;

            const src = choice.dataset.src;
            const title = choice.dataset.title;

            if (!src || !title) return;

            featuredVideo.pause();
            featuredVideo.querySelector("source").src = src;
            featuredVideo.load();
            featuredVideoTitle.textContent = title;

            videoChoices.forEach((item) => item.classList.remove("is-selected"));
            choice.classList.add("is-selected");
        });
    });
}

function addSectionNumbers() {
    document.querySelectorAll("main .card h2").forEach((heading, index) => {
        heading.dataset.sectionNumber = String(index + 1).padStart(2, "0");
    });
}

const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
        }
    });
}, {
    threshold: 0.12
});

cards.forEach((card) => revealObserver.observe(card));

const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === `#${entry.target.id}`);
        });
    });
}, {
    rootMargin: "-35% 0px -55% 0px",
    threshold: 0
});

document.querySelectorAll("main section[id]").forEach((section) => {
    sectionObserver.observe(section);
});

navLinks.forEach((link) => {
    link.addEventListener("click", () => {
        navLinks.forEach((item) => item.classList.remove("is-active"));
        link.classList.add("is-active");
    });
});

topButton?.addEventListener("click", () => {
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});

buildAtmosphere();
attachTiltEffect();
enhanceVideos();
addSectionNumbers();

window.addEventListener("pointermove", updateMousePosition, { passive: true });
window.addEventListener("scroll", updateProgress, { passive: true });
window.addEventListener("resize", updateProgress);
updateProgress();
