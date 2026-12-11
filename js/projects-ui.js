/* ==========================================================================
   Projects & Ideas — Editorial Story Rows + Bespoke Cartographic Plate Art
   ========================================================================== */

(() => {
  const data = window.PortfolioData;
  if (!data) return;

  const filterBar = document.getElementById("project-filters");
  const listEl = document.getElementById("projects-list");
  const modalBackdrop = document.getElementById("project-modal");
  const modalBody = document.getElementById("project-modal-body");
  const modalCloseBtn = document.getElementById("project-modal-close");

  let activeCategory = "all";
  const pubMap = new Map(data.publications.map((p) => [p.id, p]));

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Bespoke Earth-Observation / Cartographic plate schematics shown cleanly
  // until real project figures are supplied from each project folder.
  function renderPlateArtwork(projectId) {
    const commonOpen = `<svg class="plate-art" viewBox="0 0 640 400" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Cartographic illustration">`;
    const commonClose = `</svg>`;

    const arts = {
      "satellite-reliability-generative": `
        <rect width="640" height="400" fill="var(--bg-band)"/>
        <!-- Orbital swath & scanlines -->
        <path d="M110 -20 L270 420 M210 -20 L370 420 M310 -20 L470 420" stroke="var(--topo-line)" stroke-width="1.2" stroke-dasharray="5 6"/>
        <ellipse cx="320" cy="210" rx="190" ry="118" stroke="var(--topo-line)" stroke-width="1"/>
        <ellipse cx="320" cy="210" rx="135" ry="82" stroke="var(--topo-line)" stroke-width="1"/>
        <!-- Observed fire perimeter -->
        <path d="M225 225 C215 170 270 135 330 142 C385 148 425 182 415 232 C405 274 345 290 285 278 C245 270 232 252 225 225Z" fill="var(--accent-wash)" stroke="var(--accent)" stroke-width="2"/>
        <!-- Cloud / missing overpass band -->
        <rect x="278" y="95" width="96" height="218" rx="6" fill="var(--bg)" fill-opacity="0.72" stroke="var(--rule-strong)" stroke-dasharray="4 4"/>
        <path d="M286 150 C315 145 340 158 366 175 M286 205 C315 198 340 212 366 226 M286 258 C312 252 338 260 364 252" stroke="var(--accent)" stroke-width="1.5" stroke-dasharray="3 4"/>
        <!-- Thermal points -->
        <circle cx="255" cy="190" r="4" fill="var(--accent)"/>
        <circle cx="268" cy="238" r="3.5" fill="var(--accent)"/>
        <circle cx="392" cy="196" r="4" fill="var(--accent)"/>
        <circle cx="384" cy="242" r="3.5" fill="var(--accent)"/>
        <text x="292" y="118" fill="var(--ink-muted)" font-family="JetBrains Mono, monospace" font-size="10">MISSING PASS</text>
      `,
      "multi-sensor-perimeter-uq": `
        <rect width="640" height="400" fill="var(--bg-band)"/>
        <!-- Topographic lines -->
        <path d="M-20 310 Q160 250 320 295 T660 245" stroke="var(--topo-line)" stroke-width="1.2"/>
        <path d="M-20 260 Q170 195 330 245 T660 190" stroke="var(--topo-line)" stroke-width="1.2"/>
        <path d="M-20 120 Q180 75 350 115 T660 80" stroke="var(--topo-line)" stroke-width="1.2"/>
        <!-- Outer UQ halo -->
        <path d="M180 225 C170 150 260 95 365 110 C455 124 495 182 475 248 C454 314 340 330 255 304 C205 288 185 262 180 225Z" fill="var(--accent-wash)" stroke="var(--topo-warm)" stroke-width="1.5"/>
        <!-- Reconstructed perimeter -->
        <path d="M210 220 C202 164 275 122 360 135 C430 146 462 192 446 242 C429 292 338 304 272 284 C232 272 214 250 210 220Z" fill="var(--accent-wash)" stroke="var(--accent)" stroke-width="2.2"/>
        <!-- NIROPS dashed reference -->
        <path d="M216 216 C210 168 282 126 364 140 C428 152 456 196 440 240 C422 288 334 298 270 280 C236 268 220 246 216 216Z" stroke="var(--sage)" stroke-width="2" stroke-dasharray="6 5"/>
        <text x="42" y="362" fill="var(--ink-muted)" font-family="JetBrains Mono, monospace" font-size="10">VIIRS + GOES + MODIS · ±1.1 KM BAND</text>
      `,
      "fireline-outcomes-ml": `
        <rect width="640" height="400" fill="var(--bg-band)"/>
        <!-- Ridge contours -->
        <path d="M40 340 C150 260 220 140 340 110 C450 82 540 120 610 70" stroke="var(--topo-line)" stroke-width="1.3"/>
        <path d="M40 375 C165 295 235 175 355 145 C465 118 550 155 615 108" stroke="var(--topo-line)" stroke-width="1.3"/>
        <!-- Approaching fire heat -->
        <path d="M85 330 C130 250 210 220 295 238 C340 248 368 288 362 340 Z" fill="var(--accent-wash)"/>
        <!-- Fireline segments: holding (sage) vs breached (accent) -->
        <path d="M125 215 C205 188 285 182 365 204" stroke="var(--sage)" stroke-width="4" stroke-linecap="round"/>
        <path d="M365 204 C415 218 460 242 505 272" stroke="var(--accent)" stroke-width="4" stroke-dasharray="8 6" stroke-linecap="round"/>
        <circle cx="245" cy="188" r="5" fill="var(--sage)"/>
        <circle cx="435" cy="232" r="5" fill="var(--accent)"/>
        <text x="150" y="166" fill="var(--sage)" font-family="JetBrains Mono, monospace" font-size="10">HELD SEGMENT</text>
        <text x="422" y="212" fill="var(--accent)" font-family="JetBrains Mono, monospace" font-size="10">BREACH RISK</text>
      `,
      "prescribed-fire-optimization": `
        <rect width="640" height="400" fill="var(--bg-band)"/>
        <!-- Prescribed burn unit polygon -->
        <polygon points="155,105 465,85 515,285 190,315" fill="var(--sage-wash)" stroke="var(--sage)" stroke-width="1.8"/>
        <!-- Strip ignition lines -->
        <line x1="205" y1="138" x2="438" y2="124" stroke="var(--accent)" stroke-width="2" stroke-dasharray="10 6"/>
        <line x1="215" y1="186" x2="458" y2="172" stroke="var(--accent)" stroke-width="2" stroke-dasharray="10 6"/>
        <line x1="224" y1="234" x2="472" y2="220" stroke="var(--accent)" stroke-width="2" stroke-dasharray="10 6"/>
        <line x1="232" y1="278" x2="480" y2="264" stroke="var(--accent)" stroke-width="2" stroke-dasharray="10 6"/>
        <!-- Targeted fuel treatment boundary highlight -->
        <path d="M465 85 L515 285" stroke="var(--accent)" stroke-width="6" stroke-opacity="0.45" stroke-linecap="round"/>
        <text x="42" y="362" fill="var(--ink-muted)" font-family="JetBrains Mono, monospace" font-size="10">1,600-RUN FACTORIAL · IGNITION &amp; TREATMENT</text>
      `,
      "wui-threat-burn-probability": `
        <rect width="640" height="400" fill="var(--bg-band)"/>
        <!-- Canyon contours -->
        <ellipse cx="215" cy="210" rx="150" ry="110" stroke="var(--topo-warm)" stroke-width="1.4" fill="var(--accent-wash)"/>
        <ellipse cx="215" cy="210" rx="95" ry="68" stroke="var(--accent)" stroke-width="1.4" fill="var(--accent-wash)"/>
        <!-- Santa Ana wind vectors -->
        <path d="M270 155 L395 180 M280 205 L405 225 M265 255 L390 270" stroke="var(--accent)" stroke-width="1.4" stroke-dasharray="4 4"/>
        <!-- WUI neighborhood footprints -->
        <rect x="435" y="135" width="26" height="18" rx="2" fill="var(--sage-wash)" stroke="var(--sage)" stroke-width="1.4"/>
        <rect x="472" y="155" width="32" height="20" rx="2" fill="var(--sage-wash)" stroke="var(--sage)" stroke-width="1.4"/>
        <rect x="442" y="195" width="28" height="22" rx="2" fill="var(--sage-wash)" stroke="var(--sage)" stroke-width="1.4"/>
        <rect x="484" y="218" width="24" height="18" rx="2" fill="var(--sage-wash)" stroke="var(--sage)" stroke-width="1.4"/>
        <rect x="450" y="252" width="34" height="20" rx="2" fill="var(--sage-wash)" stroke="var(--sage)" stroke-width="1.4"/>
        <line x1="416" y1="100" x2="416" y2="305" stroke="var(--ink-muted)" stroke-width="1.3" stroke-dasharray="5 5"/>
        <text x="426" y="112" fill="var(--sage)" font-family="JetBrains Mono, monospace" font-size="10">WUI BOUNDARY</text>
      `,
      "scenario-mpc-suppression": `
        <rect width="640" height="400" fill="var(--bg-band)"/>
        <!-- Uncontrolled counterfactual -->
        <ellipse cx="290" cy="215" rx="185" ry="110" stroke="var(--topo-warm)" stroke-width="1.6" stroke-dasharray="6 5"/>
        <!-- Controlled MPC spread -->
        <path d="M145 215 C145 152 225 128 315 142 C355 148 370 182 370 215 C370 250 355 280 310 288 C222 302 145 276 145 215Z" fill="var(--accent-wash)" stroke="var(--accent)" stroke-width="2"/>
        <!-- Receding-horizon suppression arc -->
        <path d="M385 110 Q420 215 385 318" stroke="var(--sage)" stroke-width="4" stroke-linecap="round"/>
        <circle cx="385" cy="110" r="5" fill="var(--bg)" stroke="var(--sage)" stroke-width="2.5"/>
        <text x="425" y="218" fill="var(--sage)" font-family="JetBrains Mono, monospace" font-size="10">MPC LINE (-49.6%)</text>
      `,
      "controls-robotics-energy": `
        <rect width="640" height="400" fill="var(--bg-band)"/>
        <!-- Signal / trajectory response curve -->
        <line x1="70" y1="220" x2="570" y2="220" stroke="var(--rule-strong)" stroke-width="1"/>
        <path d="M70 295 C120 110 175 110 225 210 C265 285 315 165 365 208 C415 246 475 208 570 220" stroke="var(--sage)" stroke-width="2.4"/>
        <path d="M70 295 C125 135 180 132 230 216 C272 272 320 182 370 212 C420 236 480 214 570 220" stroke="var(--accent)" stroke-width="1.6" stroke-dasharray="5 5"/>
        <text x="72" y="356" fill="var(--ink-muted)" font-family="JetBrains Mono, monospace" font-size="10">SYSTEM ID · SLAM · REAL-TIME CONTROLS</text>
      `
    };

    return commonOpen + (arts[projectId] || arts["multi-sensor-perimeter-uq"]) + commonClose;
  }

  function renderFilters() {
    if (!filterBar) return;
    filterBar.innerHTML = data.projectCategories
      .map(
        (cat) => `
        <button
          type="button"
          class="filter-pill ${cat.id === activeCategory ? "active" : ""}"
          data-category="${cat.id}"
          aria-pressed="${cat.id === activeCategory}"
        >
          ${escapeHtml(cat.label)}
        </button>`
      )
      .join("");

    filterBar.querySelectorAll(".filter-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCategory = btn.getAttribute("data-category");
        renderFilters();
        renderProjects();
      });
    });
  }

  function renderProjects() {
    if (!listEl) return;
    const items =
      activeCategory === "all"
        ? data.projects
        : data.projects.filter((p) => p.category === activeCategory);

    listEl.innerHTML = items
      .map((project, idx) => {
        const plateNum = String(idx + 1).padStart(2, "0");
        const firstFig = project.coverFigure || (project.figures && project.figures[0]);
        const leadMetric = project.headlineMetrics && project.headlineMetrics[0];
        const linkedPubs = (project.publicationIds || [])
          .map((id) => pubMap.get(id))
          .filter(Boolean);
        const { github, zenodo, datasetNote, datasetMailto, posterPdf, posterLabel, scholarUrl, demoId } = project.links || {};

        const visualMarkup =
          firstFig && firstFig.src
            ? `<img src="${escapeHtml(firstFig.src)}" alt="${escapeHtml(firstFig.caption || project.title)}" loading="lazy" />`
            : renderPlateArtwork(project.id);

        const captionText =
          firstFig && firstFig.src
            ? firstFig.caption
            : `${firstFig ? firstFig.placeholderTitle : project.title}`;

        return `
        <article class="bento-card" data-project-id="${escapeHtml(project.id)}">
          <figure class="bento-visual" data-open-project="${escapeHtml(project.id)}" title="Open full project case study">
            ${visualMarkup}
          </figure>

          <div class="bento-body">
            <div class="bento-meta">
              <span class="bento-num">${plateNum}</span>
              <span>&middot;</span>
              <span>${escapeHtml(project.categoryLabel)}</span>
              <span class="bento-status-pill">${escapeHtml(project.status)}</span>
              ${demoId ? `<span class="bento-demo-badge">Live Demo</span>` : ""}
            </div>

            <h3 class="bento-title">
              <button type="button" data-open-project="${escapeHtml(project.id)}">
                ${escapeHtml(project.title)}
              </button>
            </h3>

            <p class="bento-blurb">${escapeHtml(project.tagline)}</p>

            ${
              leadMetric
                ? `<div class="bento-metric-strip">
                    <span class="bento-metric-val">${escapeHtml(leadMetric.value)}</span>
                    <span class="bento-metric-lbl">${escapeHtml(leadMetric.label)}</span>
                  </div>`
                : ""
            }

            <div class="bento-links">
              <button type="button" class="editorial-link" data-open-project="${escapeHtml(project.id)}">
                Read Case Study &rarr;
              </button>

              ${
                demoId
                  ? `<button type="button" class="editorial-link" data-jump-demo="${escapeHtml(demoId)}">
                      Play Live Demo
                    </button>`
                  : ""
              }

              ${
                github
                  ? `<a class="story-repo-link" href="${escapeHtml(github)}" target="_blank" rel="noopener noreferrer">GitHub &nearr;</a>`
                  : ""
              }

              ${
                zenodo
                  ? `<a class="story-repo-link" href="${escapeHtml(zenodo)}" target="_blank" rel="noopener noreferrer">Zenodo &nearr;</a>`
                  : datasetNote
                    ? `<a class="story-repo-link" href="${escapeHtml(datasetMailto || "mailto:ymatey@ucsd.edu")}">Dataset on Request</a>`
                    : ""
              }

              ${
                posterPdf
                  ? `<a class="story-repo-link" href="${escapeHtml(posterPdf)}" target="_blank" rel="noopener noreferrer">${escapeHtml(posterLabel || "Poster PDF")} &nearr;</a>`
                  : ""
              }

              ${
                scholarUrl
                  ? `<a class="story-repo-link" href="${escapeHtml(scholarUrl)}" target="_blank" rel="noopener noreferrer">Scholar &nearr;</a>`
                  : ""
              }
            </div>
          </div>
        </article>`;
      })
      .join("");

    listEl.querySelectorAll("[data-open-project]").forEach((el) => {
      el.addEventListener("click", () => {
        openProjectModal(el.getAttribute("data-open-project"));
      });
    });

    listEl.querySelectorAll("[data-jump-demo]").forEach((el) => {
      el.addEventListener("click", () => {
        jumpToDemo(el.getAttribute("data-jump-demo"));
      });
    });
  }

  function jumpToDemo(demoId) {
    closeProjectModal();
    if (window.PortfolioDemos && typeof window.PortfolioDemos.selectDemo === "function") {
      window.PortfolioDemos.selectDemo(demoId);
    }
    const demosSection = document.getElementById("demos");
    if (demosSection) {
      demosSection.scrollIntoView({ behavior: "smooth" });
    }
  }

  function renderFigureItems(figures) {
    return (figures || [])
      .map((fig) =>
        fig.src
          ? `<figure class="modal-figure ${fig.wide ? "modal-figure--wide" : ""}">
              <a class="modal-figure-frame modal-figure-link" href="${escapeHtml(fig.src)}" target="_blank" rel="noopener noreferrer" title="Open full-resolution figure">
                <img src="${escapeHtml(fig.src)}" alt="${escapeHtml(fig.caption)}" loading="lazy" />
              </a>
              <figcaption>${escapeHtml(fig.caption)}</figcaption>
            </figure>`
          : `<figure class="modal-figure ${fig.wide ? "modal-figure--wide" : ""}">
              <div class="modal-figure-frame modal-figure-empty">
                <strong>${escapeHtml(fig.placeholderTitle)}</strong>
                <span>${escapeHtml(fig.placeholderHint)}</span>
              </div>
              <figcaption>${escapeHtml(fig.caption)}</figcaption>
            </figure>`
      )
      .join("");
  }

  function openProjectModal(projectId) {
    const project = data.projects.find((p) => p.id === projectId);
    if (!project || !modalBackdrop || !modalBody) return;

    const linkedPubs = (project.publicationIds || [])
      .map((id) => pubMap.get(id))
      .filter(Boolean);
    const { github, zenodo, datasetNote, datasetMailto, posterPdf, posterLabel, scholarUrl, demoId } = project.links || {};
    const hasPublicArtifact = Boolean(github || zenodo || datasetNote || posterPdf || scholarUrl);

    modalBody.innerHTML = `
      <p class="modal-kicker">${escapeHtml(project.categoryLabel)} &middot; ${escapeHtml(project.status)} &middot; ${escapeHtml(project.timeframe)}</p>
      <h2 class="modal-title">${escapeHtml(project.title)}</h2>
      <p class="modal-lead">${escapeHtml(project.summary)}</p>

      <div class="modal-resource-bar">
        ${
          github
            ? `<a class="btn btn-primary btn-sm" href="${escapeHtml(github)}" target="_blank" rel="noopener noreferrer">GitHub Repository &nearr;</a>`
            : posterPdf
              ? `<a class="btn btn-primary btn-sm" href="${escapeHtml(posterPdf)}" target="_blank" rel="noopener noreferrer">${escapeHtml(posterLabel || "Poster PDF")} &nearr;</a>`
              : `<span class="mono" style="font-size:0.74rem; color:var(--ink-muted);">GitHub repo: to be linked</span>`
        }
        ${
          zenodo
            ? `<a class="btn btn-secondary btn-sm" href="${escapeHtml(zenodo)}" target="_blank" rel="noopener noreferrer">Zenodo Archive &nearr;</a>`
            : datasetNote
              ? `<a class="btn btn-secondary btn-sm" href="${escapeHtml(datasetMailto || "mailto:ymatey@ucsd.edu")}">${escapeHtml(datasetNote)} &nearr;</a>`
              : scholarUrl
                ? `<a class="btn btn-secondary btn-sm" href="${escapeHtml(scholarUrl)}" target="_blank" rel="noopener noreferrer">Google Scholar &nearr;</a>`
                : hasPublicArtifact
                  ? ""
                  : `<span class="mono" style="font-size:0.74rem; color:var(--ink-muted);">&middot; Zenodo archive: to be linked</span>`
        }
        ${
          demoId
            ? `<button type="button" class="btn btn-secondary btn-sm" data-jump-demo="${escapeHtml(demoId)}">Launch Interactive Demo &rarr;</button>`
            : ""
        }
      </div>

      <div class="modal-metrics-ledger">
        ${project.headlineMetrics
          .map(
            (m) => `
          <div>
            <div class="modal-metric-val">${escapeHtml(m.value)}</div>
            <div class="modal-metric-lbl">${escapeHtml(m.label)}</div>
          </div>`
          )
          .join("")}
      </div>

      <div class="modal-section">
        <h3 class="modal-section-heading">Why It Matters</h3>
        <p style="margin:0; color:var(--ink-secondary);">${escapeHtml(project.deepDive.idea)}</p>
      </div>

      <div class="modal-two-col">
        <div class="modal-section">
          <h3 class="modal-section-heading">Approach</h3>
          <ul class="modal-list">
            ${project.deepDive.methodology.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
          </ul>
        </div>
        <div class="modal-section">
          <h3 class="modal-section-heading">Key Results</h3>
          <ul class="modal-list modal-list--accent">
            ${project.deepDive.headlineResults.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
          </ul>
        </div>
      </div>

      ${
        project.subprojects && project.subprojects.length
          ? `<div class="modal-section">
              <h3 class="modal-section-heading">Project Tracks &amp; Visual Results</h3>
              <div class="modal-subprojects">
                ${project.subprojects
                  .map(
                    (sp) => `
                  <div class="modal-subproject-block">
                    <h4 class="modal-subproject-title">${escapeHtml(sp.title)}</h4>
                    <ul class="modal-list">
                      ${sp.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}
                    </ul>
                    ${
                      sp.figures && sp.figures.length
                        ? `<div class="modal-figures-grid modal-subproject-figures">
                            ${renderFigureItems(sp.figures)}
                          </div>`
                        : ""
                    }
                  </div>`
                  )
                  .join("")}
              </div>
            </div>`
          : ""
      }

      ${
        project.figures && project.figures.length
          ? `<div class="modal-section">
              <h3 class="modal-section-heading">Figures &amp; Visual Plates</h3>
              <div class="modal-figures-grid">
                ${renderFigureItems(project.figures)}
              </div>
            </div>`
          : ""
      }

      ${
        linkedPubs.length
          ? `<div class="modal-section">
              <h3 class="modal-section-heading">Associated Publications</h3>
              ${linkedPubs
                .map(
                  (pub) => `
                <div class="modal-pub-row">
                  <div>
                    <div class="modal-pub-title">${escapeHtml(pub.title)}</div>
                    <div class="modal-pub-meta">${escapeHtml(pub.authors)} &middot; <em>${escapeHtml(pub.venue)}</em> (${pub.year}) &middot; ${escapeHtml(pub.status)}</div>
                  </div>
                  <div class="modal-pub-actions">
                    ${
                      pub.url
                        ? `<a class="editorial-link" href="${escapeHtml(pub.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(pub.urlLabel || (pub.doi ? "DOI" : "Link"))} &nearr;</a>`
                        : ""
                    }
                    ${
                      pub.posterPdf
                        ? `<a class="editorial-link" href="${escapeHtml(pub.posterPdf)}" target="_blank" rel="noopener noreferrer">Poster PDF &nearr;</a>`
                        : ""
                    }
                    ${
                      pub.github
                        ? `<a class="editorial-link" href="${escapeHtml(pub.github)}" target="_blank" rel="noopener noreferrer">GitHub &nearr;</a>`
                        : ""
                    }
                    <button type="button" class="editorial-link" data-copy-bib="${escapeHtml(pub.id)}">Copy BibTeX</button>
                  </div>
                </div>`
                )
                .join("")}
            </div>`
          : ""
      }

      <div class="modal-tags-line">
        Methods &amp; Data: ${project.tags.map(escapeHtml).join(" · ")}
      </div>
    `;

    modalBody.querySelectorAll("[data-jump-demo]").forEach((btn) => {
      btn.addEventListener("click", () => jumpToDemo(btn.getAttribute("data-jump-demo")));
    });

    modalBody.querySelectorAll("[data-copy-bib]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const pub = pubMap.get(btn.getAttribute("data-copy-bib"));
        if (!pub) return;
        try {
          await navigator.clipboard.writeText(pub.bibtex);
          const orig = btn.textContent;
          btn.textContent = "Copied";
          setTimeout(() => {
            btn.textContent = orig;
          }, 1500);
        } catch {
          btn.textContent = "See Bibliography";
        }
      });
    });

    modalBackdrop.classList.add("open");
    modalBackdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (modalCloseBtn) modalCloseBtn.focus();
  }

  function closeProjectModal() {
    if (!modalBackdrop) return;
    modalBackdrop.classList.remove("open");
    modalBackdrop.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeProjectModal);
  if (modalBackdrop) {
    modalBackdrop.addEventListener("click", (e) => {
      if (e.target === modalBackdrop) closeProjectModal();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modalBackdrop && modalBackdrop.classList.contains("open")) {
      closeProjectModal();
    }
  });

  function setCategory(catId) {
    activeCategory = catId || "all";
    renderFilters();
    renderProjects();
  }

  renderFilters();
  renderProjects();

  window.PortfolioProjectsUI = { openProjectModal, closeProjectModal, setCategory };
})();
