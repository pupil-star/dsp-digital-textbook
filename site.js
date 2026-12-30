const book = window.DSP_BOOK;
const collapsedSections = new Set((book?.chapters || []).map((chapter) => chapter.id));

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const byId = (id) => document.getElementById(id);

let searchQuery = "";
let headingObserver = null;

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function allLessons() {
  if (!book?.chapters) return [];
  return book.chapters.flatMap((chapter) =>
    chapter.lessons.map((lesson) => ({
      ...lesson,
      chapterId: chapter.id,
      chapterTitle: chapter.title
    }))
  );
}

function routeId() {
  return decodeURIComponent(location.hash.replace(/^#/, ""));
}

function currentRoute() {
  if (!book?.chapters) return null;
  const id = routeId();
  const chapter = book.chapters.find((item) => `chapter-${item.id}` === id);
  if (chapter) return { type: "chapter", chapter };
  const lesson = allLessons().find((item) => item.id === id);
  if (lesson) return { type: "lesson", lesson };
  const first = allLessons()[0];
  return first ? { type: "lesson", lesson: first } : null;
}

function renderSidebar() {
  const route = currentRoute();
  const activeLessonId = route?.type === "lesson" ? route.lesson.id : "";
  const activeChapterId = route?.type === "chapter" ? route.chapter.id : "";
  const previousScrollTop = $(".sidebar-scroll")?.scrollTop || 0;

  const sections = book.chapters.map((chapter) => {
    const closed = collapsedSections.has(chapter.id);
    const lessons = chapter.lessons.map((lesson) => `
      <a class="chapter-item${lesson.id === activeLessonId ? " active" : ""}"
         href="#${encodeURIComponent(lesson.id)}"
         data-nav
         data-title="${escapeHtml(`${chapter.title} ${lesson.title}`)}">
        <span class="lesson-number">${escapeHtml(lesson.number)}</span>
        <span class="lesson-title">${escapeHtml(lesson.title)}</span>
      </a>
    `).join("");

    return `
      <section class="section-group" data-section-id="${escapeHtml(chapter.id)}">
        <div class="section-heading">
          <button type="button" class="section-toggle"
                  data-action="toggle-section"
                  data-id="${escapeHtml(chapter.id)}"
                  aria-expanded="${!closed}"
                  aria-controls="section-lessons-${escapeHtml(chapter.id)}"
                  aria-label="${closed ? "展开" : "收起"}${escapeHtml(chapter.title)}">
            <span class="section-chevron" aria-hidden="true">▾</span>
          </button>
          <a class="section-title${chapter.id === activeChapterId ? " active" : ""}"
             href="#chapter-${encodeURIComponent(chapter.id)}"
             data-nav>
            <span class="section-number">第${chapter.chapterNumber}章</span>${escapeHtml(chapter.title)}
          </a>
        </div>
        <div class="section-lessons" id="section-lessons-${escapeHtml(chapter.id)}"${closed ? " hidden" : ""}>
          ${lessons || '<p class="section-lessons-empty">暂无小节</p>'}
        </div>
      </section>
    `;
  }).join("");

  byId("sidebar-content").innerHTML = `
    <div class="sidebar-tools">
      <div class="sidebar-heading">
        <h2>章节目录</h2>
        <button id="sidebar-toggle" type="button" aria-expanded="true" aria-controls="sidebar" aria-label="收起目录" title="收起目录">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
            <rect x="3" y="4" width="18" height="16" rx="2"></rect>
            <path d="M8 4v16m8-11-3 3 3 3"></path>
          </svg>
        </button>
      </div>
      <div class="search">
        <input id="chapter-search" type="search" maxlength="512" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" placeholder="查找小节…" aria-label="查找教材小节" value="${escapeHtml(searchQuery)}">
      </div>
    </div>
    <div class="sidebar-scroll" tabindex="0" role="region" aria-label="章节目录滚动区">
      <nav id="chapter-list" aria-label="章节目录">${sections}</nav>
    </div>
  `;

  if (searchQuery) filterSidebar(searchQuery);
  const sidebarScroll = $(".sidebar-scroll");
  if (sidebarScroll) sidebarScroll.scrollTop = previousScrollTop;
}

function filterSidebar(query) {
  searchQuery = query;
  const normalized = query.trim().toLowerCase();
  $$("#chapter-list .section-group").forEach((group) => {
    const rows = $$(".chapter-item", group);
    let visibleCount = 0;
    rows.forEach((row) => {
      const show = !normalized || row.dataset.title.toLowerCase().includes(normalized);
      row.hidden = !show;
      if (show) visibleCount += 1;
    });
    const title = $(".section-title", group)?.textContent.toLowerCase() || "";
    const chapterMatches = normalized && title.includes(normalized);
    group.hidden = Boolean(normalized) && visibleCount === 0 && !chapterMatches;
    const list = $(".section-lessons", group);
    const closed = !normalized && collapsedSections.has(group.dataset.sectionId);
    list.hidden = closed || group.hidden;
    $(".section-toggle", group)?.setAttribute("aria-expanded", String(!closed));
  });
}

function renderCurrent(options = {}) {
  if (!book?.chapters?.length) {
    byId("main").innerHTML = '<div class="empty"><h1>教材内容未加载</h1><p>请确认 book-data.js 与 index.html 位于同一目录。</p></div>';
    return;
  }

  const route = currentRoute();
  stopReadingTracking();
  if (route.type === "chapter") renderChapter(route.chapter);
  else renderLesson(route.lesson);
  renderSidebar();
  setupReadingTracking();
  if (options.scroll !== false) {
    window.scrollTo({ top: 0, behavior: "auto" });
  }
}

function renderLesson(lesson) {
  const lessons = allLessons();
  const index = lessons.findIndex((item) => item.id === lesson.id);
  const previous = lessons[index - 1];
  const next = lessons[index + 1];
  const chapter = book.chapters.find((item) => item.id === lesson.chapterId);
  const chapterLabel = `第${chapter.chapterNumber}章 ${chapter.title}`;
  const titleNumber = lesson.number ? `<span class="body-title-number">${escapeHtml(lesson.number)}</span>` : "";

  byId("main").innerHTML = `
    <div class="reading-layout">
      <article>
        <div class="breadcrumb"><a href="#chapter-${encodeURIComponent(chapter.id)}" data-nav>${escapeHtml(chapterLabel)}</a></div>
        <h1>${titleNumber}<span class="lesson-title-text">${escapeHtml(lesson.title)}</span></h1>
        ${lesson.summary ? `<p class="chapter-summary">${escapeHtml(lesson.summary)}</p>` : ""}
        <div class="lesson-body prose" id="lesson-body">${lesson.body || "<p>本节暂无内容。</p>"}</div>
        <nav class="footer-nav" aria-label="前后小节">
          ${previous ? `<a href="#${encodeURIComponent(previous.id)}" data-nav><small>上一小节</small>${escapeHtml(previous.number)} ${escapeHtml(previous.title)}</a>` : "<span></span>"}
          ${next ? `<a href="#${encodeURIComponent(next.id)}" data-nav><small>下一小节</small>${escapeHtml(next.number)} ${escapeHtml(next.title)}</a>` : ""}
        </nav>
      </article>
      <aside class="reading-aside">
        <nav class="toc-panel" aria-label="本节目录">
          <p>本节目录</p>
          <div id="right-toc-content"></div>
        </nav>
      </aside>
    </div>
  `;
  prepareMathFormulas(byId("lesson-body"));
  applyVideoMap(lesson);
  renderRightToc(lesson);
  document.title = `${lesson.number ? `${lesson.number} ` : ""}${lesson.title} · 数字信号处理数字教材`;
}

function prepareMathFormulas(container) {
  if (!container) return;
  for (const math of $$('math[display="block"]', container)) {
    if (math.closest(".formula-code, .formula-math")) continue;
    const wrapper = document.createElement("span");
    wrapper.className = "math-block-scroll";
    math.before(wrapper);
    wrapper.appendChild(math);
  }
  const formulas = $$(".formula-code", container);
  for (const formula of formulas) {
    const isBlock = Boolean(formula.closest(".formula-block"));
    const math = [...formula.children].find((child) => child.localName === "math");
    if (!math) {
      formula.classList.add("formula-invalid");
      console.warn("公式缺少 MathML", formula.getAttribute("data-latex"));
      continue;
    }
    math.setAttribute("display", isBlock ? "block" : "inline");
    if (!isBlock) {
      formula.classList.add("inline-formula");
      if (formula.getBoundingClientRect().right > document.documentElement.clientWidth - 12) {
        formula.classList.add("inline-formula-break");
      }
    }
  }
}

function renderRightToc(lesson) {
  const container = byId("right-toc-content");
  const body = byId("lesson-body");
  if (!container || !body) return;

  const groups = [];
  const headings = $$("h2", body);
  if (headings.length) {
    const links = headings.map((heading, index) => {
      const id = `reading-heading-${index + 1}`;
      heading.id = id;
      return `<a href="#${id}" data-toc-link="${id}">${escapeHtml(heading.textContent.trim())}</a>`;
    }).join("");
    groups.push(`<section class="toc-group" data-toc-group="headings">${links}</section>`);
  }

  const videos = $$(".video-figure", body);
  if (videos.length) {
    const links = videos.map((figure, index) => {
      const id = figure.id;
      const caption = figure.querySelector("figcaption")?.textContent.trim() || `视频 ${index + 1}`;
      return `<a class="toc-resource-link" href="#${encodeURIComponent(id)}" data-toc-link="${escapeHtml(id)}">${escapeHtml(caption)}</a>`;
    }).join("");
    groups.push(`
      <section class="toc-group" data-toc-group="videos">
        <div class="toc-group-title">视频</div>
        ${links}
      </section>
    `);
  }

  const interactiveLinks = $$("a[href]", body).filter((link) => {
    const href = link.getAttribute("href") || "";
    const text = link.textContent.trim();
    return text.includes("交互") || /\.html?(?:[?#].*)?$/i.test(href);
  });
  if (interactiveLinks.length) {
    const links = interactiveLinks.map((link, index) => {
      const id = `interactive-resource-${lesson.id}-${index + 1}`;
      link.id = id;
      const firstLabel = [...link.querySelectorAll("span")]
        .map((span) => span.textContent.trim())
        .find((text) => text && !text.includes("打开网页"));
      const label = firstLabel || link.textContent.replace(/打开网页\s*↗?/g, "").trim() || `交互学习网页 ${index + 1}`;
      return `<a class="toc-resource-link" href="#${encodeURIComponent(id)}" data-toc-link="${escapeHtml(id)}">${escapeHtml(label)}</a>`;
    }).join("");
    groups.push(`
      <section class="toc-group" data-toc-group="interactive">
        <div class="toc-group-title">交互学习</div>
        ${links}
      </section>
    `);
  }

  container.innerHTML = groups.join("");
}

function renderChapter(chapter) {
  const lessons = chapter.lessons.map((lesson) => `
    <a class="resource-link" data-nav href="#${encodeURIComponent(lesson.id)}">
      <div>
        <strong>${lesson.number ? `<span class="lesson-number">${escapeHtml(lesson.number)}</span> ` : ""}${escapeHtml(lesson.title)}</strong>
        ${lesson.summary ? `<p>${escapeHtml(lesson.summary)}</p>` : ""}
      </div>
      <span aria-hidden="true">→</span>
    </a>
  `).join("");
  byId("main").innerHTML = `
    <article class="chapter-intro">
      <h1><span class="body-title-number">第${chapter.chapterNumber}章</span>${escapeHtml(chapter.title)}</h1>
      ${chapter.sourceHeading ? `<p class="chapter-summary">${escapeHtml(chapter.sourceHeading)}</p>` : ""}
      ${chapter.intro ? `<div class="chapter-intro-body prose">${chapter.intro}</div>` : ""}
      <h2>本章小节</h2>
      <nav class="chapter-overview-list">${lessons}</nav>
    </article>
  `;
  document.title = `第${chapter.chapterNumber}章 ${chapter.title} · 数字信号处理数字教材`;
}

function applyVideoMap(lesson) {
  const entries = window.DSP_VIDEO_MAP?.[lesson.id];
  const body = byId("lesson-body");
  if (!Array.isArray(entries) || !body) return;

  let videoIndex = 0;
  for (const entry of entries) {
    if (!entry?.src) continue;
    videoIndex += 1;
    const figure = document.createElement("figure");
    figure.className = "video-figure";
    figure.id = `lesson-video-${lesson.id}-${videoIndex}`;

        const shell = document.createElement("div");
    shell.className = "video-shell";
    shell.dataset.src = entry.src;
    if (location.protocol === "https:" && window.DSP_VIDEO_CDN_BASE) {
      shell.dataset.cdnSrc = `${window.DSP_VIDEO_CDN_BASE}${entry.src}`;
    }
    if (entry.poster) shell.dataset.poster = entry.poster;

    const facade = document.createElement("button");
    facade.className = "video-facade";
    facade.type = "button";
    facade.setAttribute(
      "aria-label",
      `播放视频${entry.title ? `：${entry.title}` : ""}`
    );
    const posterMarkup = entry.poster
      ? `<img class="video-poster" src="${escapeHtml(entry.poster)}" alt="" loading="lazy" decoding="async">`
      : "";
    facade.innerHTML = `
      ${posterMarkup}
      <span class="video-play-icon" aria-hidden="true">▶</span>
      <strong>点击播放</strong>
      <small>点击后加载视频</small>
    `;

    shell.appendChild(facade);
    figure.appendChild(shell);

    if (entry.title) {
      const caption = document.createElement("figcaption");
      caption.textContent = entry.title;
      figure.appendChild(caption);
    }

    if (entry.targetHeading) {
      const target = [...body.querySelectorAll("h2,p")].find(
        heading => heading.textContent.trim().startsWith(entry.targetHeading.trim())
      );

      if (target) {
        target.insertAdjacentElement(
          entry.placement === "before" ? "beforebegin" : "afterend",
          figure
        );
        continue;
      }
    }

    if (entry.targetMediaId) {
      const media = body.querySelector(`[data-media-id="${String(entry.targetMediaId).replaceAll('"', "")}"]`);
      const anchor = media?.closest(".formula-block, figure, p, tr") || media;
      if (anchor) {
        const position = entry.placement === "before" ? "beforebegin" : "afterend";
        anchor.insertAdjacentElement(position, figure);
        continue;
      }
    }
    body.appendChild(figure);
  }
}

document.addEventListener("click", (event) => {
  const facade = event.target.closest(".video-facade");
  if (!facade) return;

  const shell = facade.closest(".video-shell");
  const video = document.createElement("video");

  video.src = shell.dataset.cdnSrc || shell.dataset.src;
  video.controls = true;
  video.playsInline = true;
  video.preload = "auto";

  if (shell.dataset.poster) {
    video.poster = shell.dataset.poster;
  }

  // CDN 不可达时无缝回退到 GitHub Pages 同源视频。
  video.addEventListener("error", () => {
    if (!shell.dataset.cdnSrc || video.dataset.fallbackTried) return;
    video.dataset.fallbackTried = "1";
    video.src = shell.dataset.src;
    video.load();
    video.play().catch(() => {});
  }, { once: true });

  shell.replaceChildren(video);
  video.play().catch(() => {
    // 浏览器不允许自动播放时，保留控制条由用户点击播放
  });
});

function setupReadingTracking() {
  const headings = $$("#lesson-body h2");
  headings.forEach((heading, index) => {
    heading.id = `reading-heading-${index + 1}`;
  });
  if (!headings.length || !("IntersectionObserver" in window)) return;
  headingObserver = new IntersectionObserver((entries) => {
    const visible = entries.find((entry) => entry.isIntersecting);
    if (!visible) return;
    $$(".reading-aside a[data-toc-link]").forEach((link) => {
      if (link.dataset.tocLink === visible.target.id) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }, { rootMargin: "-120px 0px -70% 0px", threshold: 0 });
  headings.forEach((heading) => headingObserver.observe(heading));
}

// 仅 HTTPS 线上环境启用静态资源缓存；本地 file:// 打开不受影响。
if ("serviceWorker" in navigator && location.protocol === "https:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }, { once: true });
}

function stopReadingTracking() {
  headingObserver?.disconnect();
  headingObserver = null;
}

function closeMobileSidebar() {
  byId("sidebar").classList.remove("open");
  byId("menu-button").setAttribute("aria-expanded", "false");
}

document.addEventListener("click", (event) => {
  const tocLink = event.target.closest(".reading-aside a[data-toc-link]");
  if (tocLink) {
    event.preventDefault();
    const target = document.getElementById(tocLink.dataset.tocLink);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      $$(".reading-aside a[data-toc-link]").forEach((link) => link.removeAttribute("aria-current"));
      tocLink.setAttribute("aria-current", "location");
    }
    return;
  }

  const nav = event.target.closest("[data-nav]");
  if (nav) closeMobileSidebar();

  const actionElement = event.target.closest("[data-action]");
  if (actionElement?.dataset.action === "toggle-section") {
    const id = actionElement.dataset.id;
    const closed = !collapsedSections.has(id);
    if (closed) collapsedSections.add(id);
    else collapsedSections.delete(id);
    const group = actionElement.closest(".section-group");
    const list = $(".section-lessons", group);
    actionElement.setAttribute("aria-expanded", String(!closed));
    list.hidden = closed;
    actionElement.setAttribute("aria-label", `${closed ? "展开" : "收起"}${$(".section-title", group).textContent.trim()}`);
  }
});

byId("sidebar-content").addEventListener("input", (event) => {
  if (event.target.id === "chapter-search") filterSidebar(event.target.value);
});

byId("sidebar-content").addEventListener("click", (event) => {
  if (event.target.closest("#sidebar-toggle")) {
    byId("workspace").classList.add("sidebar-collapsed");
    closeMobileSidebar();
  }
});

byId("sidebar-reopen").addEventListener("click", () => {
  byId("workspace").classList.remove("sidebar-collapsed");
});

byId("menu-button").addEventListener("click", () => {
  const open = byId("sidebar").classList.toggle("open");
  byId("menu-button").setAttribute("aria-expanded", String(open));
});

window.addEventListener("hashchange", () => renderCurrent());
window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMobileSidebar();
});

if (!location.hash && allLessons()[0]) {
  const firstChapter = book.chapters[0];
  history.replaceState(null, "", `#chapter-${encodeURIComponent(firstChapter.id)}`);
}

renderCurrent();
