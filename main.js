//This is the king of the jsss basically
document.addEventListener("DOMContentLoaded", function () {
  var data = window.SiteProjects;
  var PROJECTS = data.PROJECTS;
  var CATEGORIES = data.CATEGORIES;
    //Im keeping the coming soon for now i used it in my prototype code might break so for now ima js leave it this way
  var COMING_SOON = data.COMING_SOON;
  var findProject = data.findProject;
  var projectsInCategory = data.projectsInCategory;

  var state = {
    route: "works",
    mode: "spiral",
    activeCategory: "",
    open: false
  };

  var ABOUT_ICONS = [
    "./assets/icons/circle.png",
    "./assets/icons/timethingy.png",
    "./assets/icons/basesymb.png",
    "./assets/icons/zastar.png",
    "./assets/icons/play.png",
    "./assets/icons/6.square.png"
  ];

  var LINKS = [
    ["portfolio", "https://bastiien.pages.dev"],
    ["github", "https://github.com/he3vn"],
    ["x / twitter", "https://x.com/bastiiion"],
    ["discord", "https://discord.com/users/1214534326071463977"]
  ];

  var sceneCanvas = document.getElementById("scene");
  var spiralEl = document.getElementById("works-spiral-view");
  var listEl = document.getElementById("works-list-view");
  var aboutEl = document.getElementById("about-view");
  var contactEl = document.getElementById("contact-view");
  var filtersEl = document.getElementById("filters");
  var gravityEl = document.getElementById("gravity");
  var navEl = document.getElementById("site-nav");
  var backdropEl = document.getElementById("menu-backdrop");
  var switchEl = document.getElementById("view-switch");
  var menuBtn = document.getElementById("menu-open-btn");
  var menuClose = document.getElementById("menu-close-btn");

  var lightboxEl = document.getElementById("lightbox");
  var lightboxTitleEl = document.getElementById("lightbox-title");
  var lightboxTextEl = document.getElementById("lightbox-text");
  var lightboxLinkWrapEl = document.getElementById("lightbox-link-wrap");
  var lightboxMetaEl = document.getElementById("lightbox-meta");
  var lightboxReelEl = document.getElementById("lightbox-reel");
  var lightboxCloseEl = document.getElementById("lightbox-close");
  var lightboxPrevEl = document.getElementById("lightbox-previous");
  var lightboxNextEl = document.getElementById("lightbox-next");

  var scene = null;
  var sceneRaf = null;
  var currentProject = null;
  var aboutCleanup = null;
  var aboutBuilt = false;
  var aboutRefs = null;
  var listRaf = null;
  var listHover = null;
  var stack = [];
  var curPos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  var tgtPos = { x: curPos.x, y: curPos.y };
  var curScale = 0.55;

  function esc(text) {
    return String(text || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function socialLinks() {
    return LINKS.map(function (link) {
      return '<a href="' + link[1] + '" target="_blank" rel="noopener noreferrer" class="big-link">' +
        link[0] + "</a>";
    }).join("");
  }

  function updateSceneLock() {
    if (!scene) {
      return;
    }
    var introActive = document.body.classList.contains("is-intro-active");
    var modalOpen = document.body.classList.contains("is-modal-open");
    scene.setLocked(introActive || modalOpen || state.open);
  }

  function ensureScene() {
    if (scene) {
      return;
    }
    scene = new window.SpiralScene(
      sceneCanvas,
      function (slug) {
        openProject(slug);
      },
      function () {
        window.playSound("hover");
      }
    );
    scene.setProjects(projectsInCategory(state.activeCategory));
    updateSceneLock();
  }

  function runSceneLoop() {
    if (sceneRaf || !scene) {
      return;
    }
    function frame() {
      var active = (state.route === "works" && state.mode === "spiral") || state.route === "contact";
      if (!active) {
        sceneRaf = null;
        return;
      }
      scene.update();
      sceneRaf = requestAnimationFrame(frame);
    }
    sceneRaf = requestAnimationFrame(frame);
  }

  function buildFilters() {
    var items = [{ label: "FEATURED WORK", value: "" }].concat(
      CATEGORIES.map(function (category) {
        return { label: category.toUpperCase(), value: category };
      })
    );

    filtersEl.innerHTML = items.map(function (item) {
      var active = item.value === state.activeCategory;
      return '<li class="' + (active ? "is-active" : "") + '">' +
        '<button type="button" class="' + (active ? "is-active" : "") +
        '" data-category="' + esc(item.value) + '">' + esc(item.label) + "</button></li>";
    }).join("");

    filtersEl.querySelectorAll("button").forEach(function (button) {
      button.onmouseenter = function () {
        window.playSound("hover");
      };
      button.onclick = function () {
        window.playSound("click");
        state.activeCategory = button.dataset.category;
        buildFilters();
        if (scene) {
          scene.setProjects(projectsInCategory(state.activeCategory));
        }
      };
    });
  }

  function setupGravity() {
    gravityEl.onclick = function () {
      window.playSound("switch");
      var isDark = document.documentElement.classList.toggle("is-dark");
      gravityEl.classList.toggle("is-active", isDark);
      if (scene) {
        scene.setTheme(isDark);
        scene.setWeightless(isDark);
      }
    };
  }

  function openProject(slug) {
    var project = findProject(slug);
    if (!project) {
      return;
    }

    currentProject = project;
    window.playSound("longclick");

    lightboxTitleEl.textContent = project.title;
    lightboxTextEl.textContent = project.description;

    if (project.url) {
      lightboxLinkWrapEl.innerHTML = '<a class="lightbox-repo-btn" href="' + esc(project.url) +
        '" target="_blank" rel="noopener noreferrer">OPEN REPO ↗</a>';
    } else {
      lightboxLinkWrapEl.innerHTML = "";
    }

    lightboxMetaEl.innerHTML =
      "<div><dt>[Client]</dt><dd>" + esc(project.client) + "</dd></div>" +
      "<div><dt>[Category]</dt><dd>" + esc(project.category) + "</dd></div>" +
      "<div><dt>[Year]</dt><dd>" + esc(project.year) + "</dd></div>";

    if (project.images && project.images.length > 0) {
      lightboxReelEl.classList.remove("is-empty");
      lightboxReelEl.innerHTML = project.images.map(function (image) {
        return '<img src="' + esc(image.src) + '" alt="' + esc(image.alt || project.name) + '" loading="lazy">';
      }).join("");
    } else {
      lightboxReelEl.classList.add("is-empty");
      lightboxReelEl.innerHTML =
        '<div class="soon">' +
        '<img src="' + esc(project.cover) + '" alt="' + esc(project.title) + '">' +
        '<p class="soon-title">' + esc(COMING_SOON.title) + "</p>" +
        '<p class="soon-text">' + esc(COMING_SOON.message) + "</p>" +
        "</div>";
    }

    lightboxEl.classList.add("is-open");
    document.body.classList.add("is-modal-open");
    lightboxReelEl.scrollTop = 0;
    updateSceneLock();
  }

  function closeProject() {
    if (!currentProject && !lightboxEl.classList.contains("is-open")) {
      return;
    }
    currentProject = null;
    lightboxEl.classList.remove("is-open");
    document.body.classList.remove("is-modal-open");
    window.playSound("click");
    updateSceneLock();
  }

  function stepProject(direction) {
    var list = projectsInCategory(state.route === "works" && state.mode === "spiral" ? state.activeCategory : "");
    if (!list.length || !currentProject) {
      return;
    }
    var index = list.findIndex(function (project) {
      return project.slug === currentProject.slug;
    });
    if (index < 0) {
      index = 0;
    }
    var next = (index + direction + list.length) % list.length;
    openProject(list[next].slug);
  }

  function startIntro() {
    var loader = document.getElementById("intro");
    var frame1 = document.getElementById("p-frame-1");
    var frame2 = document.getElementById("p-frame-2");
    var frame3 = document.getElementById("p-frame-3");
    var text = document.getElementById("loader-text");
    var btnSound = document.getElementById("enter-sound");
    var btnQuiet = document.getElementById("enter-nosound");
    var timeline = null;

    function finish(withSound) {
      if (timeline) {
        timeline.kill();
      }
      loader.classList.add("is-leaving");
      document.body.classList.remove("is-intro-active");
      setTimeout(function () {
        loader.classList.add("is-done");
      }, 550);
      window.enableSound(withSound);
      updateSceneLock();
      syncView();
    }

    btnSound.onclick = function () {
      finish(true);
    };
    btnQuiet.onclick = function () {
      finish(false);
    };

    if (!window.gsap) {
      frame3.style.opacity = "1";
      btnSound.classList.add("is-shown");
      btnQuiet.classList.add("is-shown");
      return;
    }

    gsap.set([frame1, frame2, frame3], { opacity: 0, scale: 0.72 });

    timeline = gsap.timeline();

    timeline.to(frame1, { opacity: 1, scale: 1, duration: 0.45, ease: "back.out(1.7)" }, 0.05);
    timeline.to(frame1, { y: -12, duration: 0.28, yoyo: true, repeat: 1, ease: "power1.inOut" }, 0.35);
    timeline.to(frame1, { opacity: 0, scale: 0.7, duration: 0.22 }, 0.95);

    timeline.add(function () {
      text.textContent = "hi, I'm Bastien!";
      text.classList.add("is-tracked");
    }, 1.08);

    timeline.fromTo(frame2, { opacity: 0, scale: 0.78, rotate: -6 },
      { opacity: 1, scale: 1, rotate: 0, duration: 0.48, ease: "back.out(1.5)" }, 1.12);
    timeline.to(frame2, { opacity: 0, scale: 0.78, duration: 0.24 }, 2.15);

    timeline.add(function () {
      text.classList.remove("is-tracked");
      text.innerHTML = "Freelancer and developer<br> based in Belgium";
    }, 2.28);

    timeline.fromTo(frame3, { opacity: 0, scale: 0.65, rotate: -14 },
      { opacity: 1, scale: 1, rotate: 0, duration: 0.55, ease: "back.out(1.7)" }, 2.32);

    timeline.add(function () {
      btnSound.classList.add("is-shown");
      btnQuiet.classList.add("is-shown");
    }, 2.75);
  }

  function setMenuOpen(next) {
    state.open = next;
    navEl.classList.toggle("is-open", next);
    backdropEl.classList.toggle("is-open", next);
    window.playSound(next ? "longclick" : "close");
    updateSceneLock();
  }

  function syncNavUI() {
    var isWorks = state.route === "works";
    switchEl.style.opacity = isWorks ? "1" : "0";
    switchEl.style.pointerEvents = isWorks ? "auto" : "none";

    switchEl.querySelectorAll(".switch-btn").forEach(function (wrap) {
      var on = isWorks && wrap.dataset.mode === state.mode;
      wrap.classList.toggle("active", on);
    });

    document.querySelectorAll("#menu-links a").forEach(function (link) {
      link.classList.toggle("is-current", link.dataset.route === state.route);
    });
  }

  function tickCursor() {
    var wrap = document.getElementById("cursor-wrap");

    if (!wrap || !listHover || listEl.classList.contains("is-hidden")) {
      listRaf = null;
      return;
    }

    curPos.x += (tgtPos.x - curPos.x) * 0.18;
    curPos.y += (tgtPos.y - curPos.y) * 0.18;
    curScale += (1 - curScale) * 0.18;

    var move = "translate3d(" + curPos.x.toFixed(1) + "px," + curPos.y.toFixed(1) + "px,0)";
    wrap.style.transform = move + " translate(-25%,-75%) scale(" + curScale.toFixed(3) + ")";

    listRaf = requestAnimationFrame(tickCursor);
  }

  function renderList() {
    listHover = null;
    stack = [];

    var rows = PROJECTS.map(function (project) {
      return '<div class="list-item" data-slug="' + esc(project.slug) + '">' +
        '<button type="button" class="list-btn">' + esc(project.name) + "</button></div>";
    }).join("");

    var html = '<div class="cursor-wrap is-hidden-cursor" id="cursor-wrap"></div>';
    html += '<div class="list-stack">' + rows + "</div>";
    html += '<div class="hover-pill-wrap" id="hover-pill-wrap">';
    html += '<div class="hover-pill"><img src="" alt=""><strong></strong></div></div>';

    listEl.innerHTML = html;

    var wrap = document.getElementById("cursor-wrap");
    var pill = document.getElementById("hover-pill-wrap");

    listEl.onmousemove = function (event) {
      tgtPos.x = event.clientX;
      tgtPos.y = event.clientY;
    };

    listEl.querySelectorAll(".list-item").forEach(function (row) {
      var project = findProject(row.dataset.slug);

      row.onmouseenter = function () {
        if (!project) {
          return;
        }
        listHover = project;
        window.playSound("hover");

        if (!stack.length || stack[stack.length - 1].slug !== project.slug) {
          stack.push(project);
          if (stack.length > 3) {
            stack.shift();
          }
          wrap.innerHTML = stack.map(function (item) {
            return '<img class="cursor-img" src="' + esc(item.cover) + '" alt="">';
          }).join("");
        }

        wrap.classList.remove("is-hidden-cursor");
        pill.querySelector("img").src = project.cover;
        pill.querySelector("strong").textContent = project.name;
        pill.classList.add("is-visible");

        if (!listRaf) {
          listRaf = requestAnimationFrame(tickCursor);
        }
      };

      row.onmouseleave = function () {
        listHover = null;
        wrap.classList.add("is-hidden-cursor");
        pill.classList.remove("is-visible");
      };

      row.querySelector("button").onclick = function () {
        if (project) {
          openProject(project.slug);
        }
      };
    });

    if (window.gsap) {
      gsap.fromTo(".list-item", { y: -24, opacity: 0, scaleY: 0.65 }, {
        y: 0,
        opacity: 1,
        scaleY: 1,
        duration: 0.45,
        stagger: 0.025
      });
    }
  }

  function buildAboutDOM() {
    var tokens = [
      "I am Bastien,",
      0,
      "a freelancer and developper based in Brussels.",
      1,
      "I design and ship websites that attract customers",
      2,
      "and help you sell your products.",
      3,
      "I started coding when I was around 13 building roblox hacks.",
      4,
      "What started as a hobby and fun place grew into my career.",
      5,
      "Today,I work with top brands across the world",
      "tailored for any aspects."
    ];

    var counter = 0;

    var manifesto = tokens.map(function (token) {
      if (typeof token === "number") {
        return '<span class="about-badge" data-after="' + (counter - 1) + '">' +
          '<img src="' + ABOUT_ICONS[token] + '" alt=""></span>';
      }

      return token.split(" ").map(function (word) {
        counter = counter + 1;
        return '<span class="about-word">' + word + "</span>";
      }).join(" ");
    }).join(" ");

    var html = '<div class="about-scroll-section" id="about-scroll">';
    html += '<div class="about-scroll-inner">';
    html += '<p class="about-manifesto">' + manifesto + "</p>";
    html += '<span class="scroll-hint" id="scroll-hint">scroll ↓</span></div></div>';
    html += '<div class="about-socials"><div class="socials-stack">';
    html += socialLinks();
    html += '<button type="button" class="big-link" id="about-contact-btn">contact</button>';
    html += '</div><p class="bottom-credits"><span>he3vn</span>';
    html += " | javascript · python · rust · typescript · css · java · html</p></div>";

    aboutEl.innerHTML = html;

    aboutEl.querySelectorAll(".big-link").forEach(function (link) {
      link.onmouseenter = function () {
        window.playSound("hover");
      };
    });

    document.getElementById("about-contact-btn").onclick = function () {
      window.playSound("longclick");
      state.route = "contact";
      syncView();
    };

    aboutRefs = {
      sec: document.getElementById("about-scroll"),
      words: Array.from(aboutEl.querySelectorAll(".about-word")),
      badges: Array.from(aboutEl.querySelectorAll(".about-badge")),
      hint: document.getElementById("scroll-hint")
    };

    aboutBuilt = true;
  }

  function renderAbout() {
    if (aboutCleanup) {
      aboutCleanup();
      aboutCleanup = null;
    }

    if (!aboutBuilt) {
      buildAboutDOM();
    }

    var section = aboutRefs.sec;
    var words = aboutRefs.words;
    var badges = aboutRefs.badges;
    var hint = aboutRefs.hint;

    var lastAlpha = new Array(words.length).fill(-1);
    var rafId = 0;
    var sectionTop = 0;
    var sectionHeight = 0;
    var lastProgress = -1;

    function measure() {
      var height = section.offsetHeight;
      if (!height) {
        sectionHeight = 0;
        return;
      }
      var rect = section.getBoundingClientRect();
      sectionTop = rect.top + window.scrollY;
      sectionHeight = height;
    }

    function paint() {
      rafId = 0;

      if (!sectionHeight) {
        measure();
        if (!sectionHeight) {
          return;
        }
      }

      var range = Math.max(1, sectionHeight - window.innerHeight);
      var progress = Math.max(0, Math.min(1, (window.scrollY - sectionTop) / range));

      if (Math.abs(progress - lastProgress) < 0.0005) {
        return;
      }
      lastProgress = progress;

      hint.style.opacity = progress > 0.08 ? "0" : "1";

      var lit = progress * words.length;

      for (var i = 0; i < words.length; i++) {
        var alpha = 0.36 + Math.max(0, Math.min(1, lit - i)) * 0.64;
        if (Math.abs(alpha - lastAlpha[i]) > 0.004) {
          lastAlpha[i] = alpha;
          words[i].style.color = "rgba(250,250,250," + alpha.toFixed(3) + ")";
        }
      }

      badges.forEach(function (badge) {
        badge.classList.toggle("is-popped", lit >= Number(badge.dataset.after) + 0.35);
      });
    }

    function onScroll() {
      if (!rafId) {
        rafId = requestAnimationFrame(paint);
      }
    }

    function onResize() {
      measure();
      lastProgress = -1;
      paint();
    }

    measure();
    lastProgress = -1;
    paint();

    var observer = null;
    if (typeof ResizeObserver === "function") {
      observer = new ResizeObserver(function () {
        measure();
        lastProgress = -1;
        paint();
      });
      observer.observe(section);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);

    aboutCleanup = function () {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      if (observer) {
        observer.disconnect();
        observer = null;
      }
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };
  }

  function renderContact() {
    var html = '<div class="panel-contact">';
    html += '<div class="ct-item ct-left">';
    html += '<div class="ct-block">';
    html += '<p class="ct-label">(Portfolio)</p>';
    html += '<p class="ct-big"><a class="ct-link" href="https://bastiien.pages.dev" target="_blank" rel="noopener noreferrer">bastiien.pages.dev</a></p>';
    html += "</div>";
    html += '<div class="ct-block">';
    html += '<p class="ct-label">(GitHub)</p>';
    html += '<p class="ct-big"><a class="ct-link" href="https://github.com/he3vn" target="_blank" rel="noopener noreferrer">github.com/he3vn</a></p>';
    html += "</div>";
    html += "</div>";

    html += '<div class="ct-item ct-right">';
    html += '<div class="ct-block">';
    html += '<p class="ct-label">(X / Twitter)</p>';
    html += '<p class="ct-big"><a class="ct-link" href="https://x.com/bastiiion" target="_blank" rel="noopener noreferrer">@bastiiion</a></p>';
    html += "</div>";
    html += '<div class="ct-block">';
    html += '<p class="ct-label">(Discord)</p>';
    html += '<p class="ct-big"><a class="ct-link" href="https://discord.com/users/1214534326071463977" target="_blank" rel="noopener noreferrer">discord</a></p>';
    html += "</div>";
    html += "</div>";

    html += '<p class="bottom-credits"><span>he3vn</span> | bastien · macos apps, terminal tools &amp; web</p>';
    html += "</div>";

    contactEl.innerHTML = html;

    contactEl.querySelectorAll(".ct-link").forEach(function (link) {
      link.onmouseenter = function () {
        window.playSound("hover");
      };
      link.onclick = function () {
        window.playSound("click");
      };
    });
  }

  function syncView() {
    if (aboutCleanup) {
      aboutCleanup();
      aboutCleanup = null;
    }

    if (listRaf) {
      cancelAnimationFrame(listRaf);
      listRaf = null;
    }

    var isSpiral = state.route === "works" && state.mode === "spiral";
    var isList = state.route === "works" && state.mode === "list";
    var isContact = state.route === "contact";

    document.body.classList.toggle("is-projects-surface", isSpiral);
    document.body.classList.toggle("is-spiral-locked", isSpiral || isContact);

    spiralEl.classList.toggle("is-hidden", !isSpiral);
    listEl.classList.toggle("is-hidden", !isList);
    aboutEl.classList.toggle("is-hidden", state.route !== "about");
    contactEl.classList.toggle("is-hidden", !isContact);

    sceneCanvas.classList.toggle("is-hidden", !isSpiral && !isContact);

    if (isSpiral || isContact) {
      ensureScene();
      scene.setMode(isSpiral ? "spiral" : "contact");
      runSceneLoop();
    } else if (scene) {
      scene.setMode("hidden");
    }

    if (isList) {
      renderList();
    } else if (state.route === "about") {
      renderAbout();
    } else if (isContact) {
      renderContact();
    }

    window.scrollTo(0, 0);
    syncNavUI();
  }

  menuBtn.onclick = function () {
    setMenuOpen(true);
  };
  menuClose.onclick = function () {
    setMenuOpen(false);
  };
  backdropEl.onclick = function () {
    setMenuOpen(false);
  };

  document.getElementById("logo-home-btn").onclick = function (event) {
    event.preventDefault();
    window.playSound("click");
    if (state.open) {
      setMenuOpen(false);
    }
    state.route = "works";
    state.mode = "spiral";
    syncView();
  };

  document.querySelectorAll("#menu-links a").forEach(function (link) {
    link.onmouseenter = function () {
      window.playSound("hover");
    };
    link.onclick = function (event) {
      event.preventDefault();
      state.route = link.dataset.route;
      setMenuOpen(false);
      syncView();
    };
  });

  switchEl.querySelectorAll(".switch-btn").forEach(function (wrap) {
    var btn = wrap.querySelector("button");
    btn.onmouseenter = function () {
      window.playSound("hover");
    };
    btn.onclick = function () {
      state.route = "works";
      state.mode = wrap.dataset.mode;
      window.playSound("switch");
      syncView();
    };
  });

  lightboxCloseEl.onclick = closeProject;
  lightboxPrevEl.onclick = function () {
    stepProject(-1);
  };
  lightboxNextEl.onclick = function () {
    stepProject(1);
  };
  lightboxEl.onclick = function (event) {
    if (event.target === lightboxEl) {
      closeProject();
    }
  };

  window.addEventListener("keydown", function (event) {
    if (lightboxEl.classList.contains("is-open")) {
      if (event.key === "Escape") {
        closeProject();
      } else if (event.key === "ArrowLeft") {
        stepProject(-1);
      } else if (event.key === "ArrowRight") {
        stepProject(1);
      }
      return;
    }

    if (event.key === "Escape" && state.open) {
      setMenuOpen(false);
    }
  });

  buildFilters();
  setupGravity();
  syncView();
  startIntro();
});
