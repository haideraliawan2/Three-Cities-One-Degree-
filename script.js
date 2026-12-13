/* Three Cities One Degree — plain JavaScript, no dependencies. */
(() => {
  "use strict";
  document.documentElement.classList.add("js");

  // 1. Minimal navigation stays visible on both desktop and phone screens.
  const header = document.querySelector(".site-header");
  const cover = document.querySelector(".cover");
  const navigation = document.querySelector(".city-navigation");
  const navigationLinks = [...navigation.querySelectorAll("[data-city]")];
  const chapters = [...document.querySelectorAll("[data-chapter]")];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const cityColors = {
    shanghai: "#742b3a",
    "new-york": "#182e43",
    "abu-dhabi": "#a65e43",
  };

  // The passport stores only city IDs in this browser, never personal data.
  // Storage can be unavailable in private/restricted browsers, so always fall back.
  const passportDialog = document.getElementById("passport-dialog");
  const passportKey = "three-cities-one-degree:passport:v1";
  let visitedCities = new Set();
  try {
    const saved = JSON.parse(localStorage.getItem(passportKey) || "[]");
    if (Array.isArray(saved))
      visitedCities = new Set(
        saved.filter((city) => Object.hasOwn(cityColors, city)),
      );
  } catch {
    /* The passport still works for this visit without storage. */
  }
  function renderPassport() {
    document.querySelectorAll("[data-stamp]").forEach((stamp) => {
      const collected = visitedCities.has(stamp.dataset.stamp);
      stamp.classList.toggle("is-collected", collected);
      document.querySelector(
        `[data-stamp-status="${stamp.dataset.stamp}"]`,
      ).textContent = collected
        ? "Chapter explored / stamp collected"
        : "Not explored yet";
    });
    document.querySelector(".passport-progress").textContent =
      `${visitedCities.size} OF 3 STAMPS COLLECTED`;
  }
  function collectPassportStamp(city) {
    if (visitedCities.has(city)) return;
    visitedCities.add(city);
    try {
      localStorage.setItem(passportKey, JSON.stringify([...visitedCities]));
    } catch {
      document.querySelector(".passport-storage-note").textContent =
        "Your stamps are available for this visit. This browser is not saving progress.";
    }
    renderPassport();
  }
  renderPassport();
  document
    .getElementById("open-passport")
    .addEventListener("click", () => openDialog(passportDialog));
  passportDialog
    .querySelectorAll("a")
    .forEach((link) =>
      link.addEventListener("click", () => passportDialog.close()),
    );

  // On touch screens, one tap expands a cover photo; another follows its link.
  document.querySelectorAll(".cover-panel").forEach((panel) => {
    panel.addEventListener("click", (event) => {
      const touchLayout =
        matchMedia("(hover: none), (pointer: coarse)").matches ||
        innerWidth <= 620;
      if (
        touchLayout &&
        cover.dataset.expanded !== panel.getAttribute("href").slice(1)
      ) {
        event.preventDefault();
        cover.dataset.expanded = panel.getAttribute("href").slice(1);
        document
          .querySelectorAll(".cover-panel")
          .forEach((item) =>
            item.setAttribute("aria-expanded", String(item === panel)),
          );
      }
    });
  });

  // The SVG plane follows the real curve, rather than moving in a straight line.
  function updateTravelRoute() {
    const route = document.querySelector(".travel-route");
    const path = document.getElementById("travel-path");
    const plane = document.getElementById("route-plane");
    if (!route || !path || !plane) return;
    const bounds = route.getBoundingClientRect();
    const progress = reducedMotion.matches
      ? 0
      : Math.max(
          0,
          Math.min(
            1,
            (window.innerHeight * 0.88 - bounds.top) /
              (window.innerHeight * 0.6 + bounds.height * 0.3),
          ),
        );
    const distance = progress * path.getTotalLength();
    const point = path.getPointAtLength(distance);
    const ahead = path.getPointAtLength(
      Math.min(path.getTotalLength(), distance + 1),
    );
    const behind = path.getPointAtLength(Math.max(0, distance - 1));
    const angle =
      (Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180) / Math.PI;
    plane.setAttribute(
      "transform",
      `translate(${point.x} ${point.y}) rotate(${angle + 90})`,
    );
  }

  // 2. Scroll progress, the current chapter, and the masthead's contrast.
  // requestAnimationFrame groups updates so each scroll event stays lightweight.
  let scrollQueued = false;
  function updateReadingPosition() {
    const availableScroll =
      document.documentElement.scrollHeight - window.innerHeight;
    const progress =
      availableScroll > 0
        ? Math.min(100, Math.max(0, (window.scrollY / availableScroll) * 100))
        : 0;
    document.documentElement.style.setProperty(
      "--page-progress",
      `${progress}%`,
    );
    header.classList.toggle(
      "over-cover",
      cover.getBoundingClientRect().bottom > header.offsetHeight,
    );

    let currentCity = null;
    const readingLine = window.innerHeight * 0.45;
    chapters.forEach((chapter) => {
      if (chapter.getBoundingClientRect().top <= readingLine)
        currentCity = chapter.dataset.chapter;
    });
    navigationLinks.forEach((link) => {
      const active = link.dataset.city === currentCity;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    document.documentElement.style.setProperty(
      "--city-color",
      cityColors[currentCity] || "#211f1d",
    );
    if (currentCity) collectPassportStamp(currentCity);
    updateTravelRoute();
    scrollQueued = false;
  }
  window.addEventListener(
    "scroll",
    () => {
      if (!scrollQueued) {
        scrollQueued = true;
        window.requestAnimationFrame(updateReadingPosition);
      }
    },
    { passive: true },
  );
  window.addEventListener("resize", () => {
    if (
      innerWidth > 620 &&
      matchMedia("(hover: hover) and (pointer: fine)").matches
    ) {
      cover.removeAttribute("data-expanded");
      document
        .querySelectorAll(".cover-panel")
        .forEach((item) => item.removeAttribute("aria-expanded"));
    }
    updateReadingPosition();
  });
  window.addEventListener("load", updateReadingPosition);
  updateReadingPosition();

  // 3. Subtle entrances reveal each spread as it reaches the viewport.
  const revealElements = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reducedMotion.matches) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.07, rootMargin: "0px 0px -15px 0px" },
    );
    revealElements.forEach((element) => revealObserver.observe(element));
  } else {
    revealElements.forEach((element) => element.classList.add("is-visible"));
  }

  // A minimal day timeline: native buttons switch complete entries in one
  // consistently sized photo-and-caption frame. No autoplay or page scrolling.
  const dayButtons = [...document.querySelectorAll("[data-day-step]")];
  const dayPanels = [...document.querySelectorAll(".day-panel")];
  dayButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const selected = button.dataset.dayStep;
      dayButtons.forEach((item) =>
        item.setAttribute("aria-pressed", String(item === button)),
      );
      dayPanels.forEach((panel) => {
        panel.hidden = panel.id !== `day-panel-${selected}`;
      });
    });
  });

  // Native buttons make the envelope and postcards work with touch and keyboard.
  const envelope = document.querySelector(".envelope-button");
  envelope.addEventListener("click", () => {
    const open = envelope.getAttribute("aria-expanded") !== "true";
    envelope.setAttribute("aria-expanded", String(open));
    envelope.setAttribute(
      "aria-label",
      open ? "Close letter to my future self" : "Open letter to my future self",
    );
    envelope.querySelector(".envelope-action").textContent = open
      ? "Close the letter"
      : "Open the letter";
    envelope.closest(".letter-stage").classList.toggle("is-open", open);
    document.getElementById("future-letter-content").inert = !open;
    document
      .getElementById("future-letter-content")
      .setAttribute("aria-hidden", String(!open));
  });
  const letterPaper = document.getElementById("future-letter-content");
  document.querySelector(".letter-close").addEventListener("click", () => {
    envelope.click();
    envelope.focus();
  });
  letterPaper.addEventListener("transitionend", (event) => {
    if (
      event.propertyName === "transform" &&
      envelope.getAttribute("aria-expanded") === "true"
    ) {
      letterPaper.scrollIntoView({
        block: "center",
        behavior: reducedMotion.matches ? "auto" : "smooth",
      });
    }
  });
  document.querySelectorAll("[data-postcard]").forEach((button) => {
    button.addEventListener("click", () => {
      const flipped = button.getAttribute("aria-pressed") !== "true";
      button.setAttribute("aria-pressed", String(flipped));
      button.classList.toggle("is-flipped", flipped);
      const cityName = button.querySelector(".postcard-front-name").textContent;
      button.setAttribute(
        "aria-label",
        flipped
          ? `Show ${cityName} postcard photograph`
          : `Read ${cityName} postcard reflection`,
      );
      button
        .querySelector(".postcard-front")
        .setAttribute("aria-hidden", String(flipped));
      button
        .querySelector(".postcard-back")
        .setAttribute("aria-hidden", String(!flipped));
      if (flipped)
        button.setAttribute(
          "aria-describedby",
          `reflection-${button.dataset.postcard}`,
        );
      else button.removeAttribute("aria-describedby");
    });
  });

  // 4. Photo information. Keep these descriptions and credits in sync when
  // changing the gallery.
  const photos = [
    {
      title: "Shanghai / After dark",
      path: "assets/shanghai.jpg",
      alt: "Shanghai’s illuminated Pudong skyline reflected in the Huangpu River at night.",
      credit: "Shanghai skyline / Unsplash",
      source: "https://unsplash.com/photos/kwnOU2zl8y0",
    },
    {
      title: "New York / A wider lens",
      path: "assets/new-york.jpg",
      alt: "The Empire State Building above Manhattan in warm evening light.",
      credit: "Manhattan skyline / Unsplash",
      source: "https://unsplash.com/photos/XS2HgqM7VmU",
    },
    {
      title: "Abu Dhabi / An open chapter",
      path: "assets/abu-dhabi.jpg",
      alt: "White domes and arches of the Sheikh Zayed Grand Mosque in Abu Dhabi.",
      credit: "Nick Fewings / Unsplash",
      source: "https://unsplash.com/photos/sfMW7-4NI-o",
    },
    {
      title: "Shanghai / At street level",
      path: "assets/shanghai-street.jpg",
      alt: "A Shanghai street illuminated by neon signs on a rainy evening.",
      credit: "David Cain / Unsplash",
      source: "https://unsplash.com/photos/QVfqbaLow4M",
    },
    {
      title: "New York / Washington Square",
      path: "assets/washington-square.jpg",
      alt: "Washington Square Arch beneath a blue sky, framed by New York buildings.",
      credit: "Josiah Gibbs / Unsplash",
      source: "https://unsplash.com/photos/A0wCnf9bVzU",
    },
    {
      title: "New York / Between the buildings",
      path: "assets/new-york-street.jpg",
      alt: "A yellow taxi passing along a New York street between tall buildings.",
      credit: "Y M / Unsplash",
      source: "https://unsplash.com/photos/jW310-nIQqo",
    },
    {
      title: "Abu Dhabi / A different horizon",
      path: "assets/desert.jpg",
      alt: "Sweeping dunes in the Abu Dhabi desert under a clear blue sky.",
      credit: "Daniel Olah / Unsplash",
      source: "https://unsplash.com/photos/_2d__opfZFM",
    },
    {
      title: "Shanghai / In daylight",
      path: "assets/shanghai-daylight.jpg",
      alt: "A quiet Shanghai street framed by red-brick buildings in daylight.",
      credit: "Shanghai in daylight / Unsplash",
      source: "https://unsplash.com/photos/w0a1QM03mdw",
    },
    {
      title: "My Shanghai / Anfu Road",
      path: "assets/anfu-road.jpg?v=3",
      alt: "New leaves growing from a cut branch in the shade on Anfu Road",
      caption: "Anfu Road / Shanghai",
      credit: "Declan Sun / Unsplash",
      source: "https://unsplash.com/photos/BnkM1cK2pv8",
    },
    {
      title: "My Shanghai / Yu Garden",
      path: "assets/yu-garden.jpg",
      alt: "Traditional pavilions and a pond at Yu Garden in Shanghai",
      caption: "Yu Garden / Shanghai",
      credit: "Sofia Romero / Unsplash",
      source: "https://unsplash.com/photos/rvXkYDk-lYs",
    },
    {
      title: "Xintiandi",
      path: "assets/xintiandi.jpg?v=3",
      alt: "A man with three white dogs in Xintiandi, Shanghai",
      caption: "Xintiandi",
      credit: "Pier Francesco Grizi / Unsplash",
      source: "https://unsplash.com/photos/GhVFj7wpTqk",
    },
    {
      title: "New York at night",
      path: "assets/new-york-night.jpg",
      alt: "Yellow taxis beneath illuminated signs in Times Square at night",
      caption: "New York at night",
      credit: "Shomitro Kumar Ghosh / Unsplash",
      source: "https://unsplash.com/photos/meOYyuCkbZ4",
    },
  ];
  const photoDialog = document.getElementById("photo-dialog");
  const creditsDialog = document.getElementById("credits-dialog");
  let currentPhoto = 0;

  function renderPhoto(index) {
    currentPhoto = (index + photos.length) % photos.length;
    const photo = photos[currentPhoto];
    document.getElementById("photo-dialog-title").textContent = photo.title;
    const image = document.getElementById("lightbox-image");
    image.src = photo.path;
    image.alt = photo.alt;
    document.getElementById("lightbox-caption").textContent =
      photo.caption || photo.alt;
    document.getElementById("lightbox-credit").textContent = photo.credit;
    document.getElementById("lightbox-source").href = photo.source;
    document.getElementById("photo-count").textContent =
      `${currentPhoto + 1} / ${photos.length}`;
  }

  function openDialog(dialog) {
    dialog.showModal();
    document.body.classList.add("modal-open");
  }
  document.querySelectorAll("[data-photo]").forEach((button) => {
    button.addEventListener("click", () => {
      renderPhoto(Number(button.dataset.photo));
      openDialog(photoDialog);
    });
  });
  document
    .getElementById("previous-photo")
    .addEventListener("click", () => renderPhoto(currentPhoto - 1));
  document
    .getElementById("next-photo")
    .addEventListener("click", () => renderPhoto(currentPhoto + 1));
  photoDialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      renderPhoto(currentPhoto - 1);
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      renderPhoto(currentPhoto + 1);
    }
  });
  document
    .getElementById("open-credits")
    .addEventListener("click", () => openDialog(creditsDialog));
  [photoDialog, creditsDialog, passportDialog].forEach((dialog) => {
    dialog
      .querySelector("[data-close-dialog]")
      .addEventListener("click", () => dialog.close());
    dialog.addEventListener("close", () =>
      document.body.classList.remove("modal-open"),
    );
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const bounds = dialog.getBoundingClientRect();
      if (
        event.clientX < bounds.left ||
        event.clientX > bounds.right ||
        event.clientY < bounds.top ||
        event.clientY > bounds.bottom
      )
        dialog.close();
    });
  });
})();
