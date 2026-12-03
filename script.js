document.addEventListener("DOMContentLoaded", () => {
    const navbar = document.querySelector(".navbar");
    const menuToggle = document.querySelector(".menu-toggle");
    const siteNav = document.querySelector(".site-nav");

    /* NAVBAR: scroll state and mobile menu */
    const updateNavbar = () => {
        navbar?.classList.toggle("scrolled", window.scrollY > 24);
    };

    updateNavbar();
    window.addEventListener("scroll", updateNavbar, { passive: true });

    const closeMenu = () => {
        if (!menuToggle || !siteNav) return;
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Abrir menu");
        siteNav.classList.remove("is-open");
        document.body.classList.remove("menu-open");
    };

    menuToggle?.addEventListener("click", () => {
        const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
        menuToggle.setAttribute("aria-expanded", String(!isOpen));
        menuToggle.setAttribute("aria-label", isOpen ? "Abrir menu" : "Fechar menu");
        siteNav?.classList.toggle("is-open", !isOpen);
        document.body.classList.toggle("menu-open", !isOpen);
    });

    siteNav?.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", (event) => {
        if (!siteNav?.classList.contains("is-open")) return;
        if (siteNav.contains(event.target) || menuToggle?.contains(event.target)) return;
        closeMenu();
    });

    /* IMAGE LIGHTBOX */
    const imagens = Array.from(document.querySelectorAll(".cover, .social-post"));
    const lightbox = document.getElementById("lightbox");
    const lightboxImg = document.getElementById("lightbox-img");
    const closeLightboxButton = document.querySelector(".lightbox .close");
    const prevButton = document.querySelector(".lightbox .prev");
    const nextButton = document.querySelector(".lightbox .next");
    let imagemAtual = 0;
    let ultimoFoco = null;

    const showImage = (index) => {
        if (!imagens.length || !lightbox || !lightboxImg) return;
        imagemAtual = (index + imagens.length) % imagens.length;
        lightboxImg.src = imagens[imagemAtual].src;
        lightboxImg.alt = imagens[imagemAtual].alt || "Imagem ampliada do portfólio";
    };

    const openLightbox = (index) => {
        if (!lightbox) return;
        ultimoFoco = document.activeElement;
        showImage(index);
        lightbox.classList.add("active");
        lightbox.setAttribute("aria-hidden", "false");
        closeLightboxButton?.focus();
    };

    const closeLightbox = () => {
        if (!lightbox) return;
        lightbox.classList.remove("active");
        lightbox.setAttribute("aria-hidden", "true");
        if (ultimoFoco instanceof HTMLElement) ultimoFoco.focus();
    };

    imagens.forEach((imagem, index) => {
        imagem.setAttribute("tabindex", "0");
        imagem.setAttribute("role", "button");
        imagem.setAttribute("aria-label", `Ampliar imagem ${index + 1}`);
        imagem.addEventListener("click", () => openLightbox(index));
        imagem.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openLightbox(index);
            }
        });
    });

    closeLightboxButton?.addEventListener("click", closeLightbox);
    nextButton?.addEventListener("click", () => showImage(imagemAtual + 1));
    prevButton?.addEventListener("click", () => showImage(imagemAtual - 1));

    lightbox?.addEventListener("click", (event) => {
        if (event.target === lightbox) closeLightbox();
    });

    /* YOUTUBE VIDEO MODAL */
    const audiovisualCards = document.querySelectorAll(".audiovisual-card[data-video-id]");
    const videoLightbox = document.getElementById("video-lightbox");
    const videoFrame = document.getElementById("video-lightbox-frame");
    const videoCloseButton = document.querySelector(".video-lightbox-close");
    let videoTrigger = null;

    const closeVideoLightbox = () => {
        if (!videoLightbox || !videoFrame) return;
        videoLightbox.classList.remove("active");
        videoLightbox.setAttribute("aria-hidden", "true");
        videoFrame.src = "";
        if (videoTrigger instanceof HTMLElement) videoTrigger.focus();
    };

    audiovisualCards.forEach((card) => {
        card.addEventListener("click", (event) => {
            event.preventDefault();
            const videoId = card.dataset.videoId;
            if (!videoId || !videoFrame || !videoLightbox) return;

            videoTrigger = card;
            videoFrame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0`;
            videoLightbox.classList.add("active");
            videoLightbox.setAttribute("aria-hidden", "false");
            videoCloseButton?.focus();
        });
    });

    videoCloseButton?.addEventListener("click", closeVideoLightbox);
    videoLightbox?.addEventListener("click", (event) => {
        if (event.target === videoLightbox) closeVideoLightbox();
    });

    /* MOTION PREVIEWS AND SOUND */
    const videos = Array.from(document.querySelectorAll(".video-card video"));
    const soundButtons = Array.from(document.querySelectorAll(".sound-btn"));
    const isTouchDevice = window.matchMedia("(hover: none)").matches;

    videos.forEach((video, index) => {
        const card = video.closest(".video-card");
        if (!card) return;

        video.muted = true;
        video.playsInline = true;

        if (!isTouchDevice) {
            card.addEventListener("mouseenter", () => {
                video.play().catch(() => {});
            });

            card.addEventListener("mouseleave", () => {
                video.pause();
                try { video.currentTime = 0; } catch (_) { /* metadata may not be ready */ }
            });
        }

        const button = soundButtons[index];
        if (!button) return;

        const volume = document.createElement("input");
        volume.className = "volume-control";
        volume.type = "range";
        volume.min = "0";
        volume.max = "1";
        volume.step = "0.05";
        volume.value = "0.7";
        volume.setAttribute("aria-label", "Ajustar volume do vídeo");
        button.insertAdjacentElement("afterend", volume);

        video.volume = Number(volume.value);
        volume.addEventListener("input", () => {
            video.volume = Number(volume.value);
        });
        volume.addEventListener("click", (event) => event.stopPropagation());

        button.addEventListener("click", (event) => {
            event.stopPropagation();
            video.muted = !video.muted;
            const soundOn = !video.muted;

            button.classList.toggle("is-playing", soundOn);
            card.classList.toggle("sound-active", soundOn);
            button.setAttribute("aria-pressed", String(soundOn));
            button.setAttribute("aria-label", soundOn ? "Desativar som" : "Ativar som");
            const label = button.querySelector("span");
            if (label) label.textContent = soundOn ? "Som ligado" : "Som";

            if (soundOn) video.play().catch(() => {});
        });
    });

    /* Subtle reveal animation; content stays visible if JS is disabled. */
    const revealTargets = document.querySelectorAll(
        ".hero-text, .hero-photo, .section h2, .video-card, .audiovisual-heading p, .audiovisual-card, .audiovisual-note, .social-client, .editorial-group, .behance-text, .behance-item, .journey-card, .journey-gallery-item, .journey-linkedin, #contato .container"
    );

    if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });

        revealTargets.forEach((element, index) => {
            element.classList.add("js-reveal");
            element.style.setProperty("--reveal-delay", `${(index % 4) * 65}ms`);
            revealObserver.observe(element);
        });
    }

    /* Keyboard controls */
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closeMenu();
            closeLightbox();
            closeVideoLightbox();
            return;
        }

        if (!lightbox?.classList.contains("active")) return;
        if (event.key === "ArrowRight") showImage(imagemAtual + 1);
        if (event.key === "ArrowLeft") showImage(imagemAtual - 1);
    });

    /* Update the footer year automatically. */
    const footerText = document.querySelector("footer p");
    if (footerText) footerText.innerHTML = `© ${new Date().getFullYear()} Osvaldo Barboza. Todos os direitos reservados.`;
});
