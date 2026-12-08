/* ==========================================================================
   Editorial Print Bibliography Renderer
   ========================================================================== */

(() => {
  const data = window.PortfolioData;
  if (!data || !data.publications) return;

  const filterBar = document.getElementById("pub-filters");
  const searchInput = document.getElementById("pub-search");
  const countEl = document.getElementById("pub-count");
  const listEl = document.getElementById("publications-list");

  if (!listEl) return;

  let activeFilter = "all";
  let searchQuery = "";

  const filters = [
    { id: "all", label: "All" },
    { id: "status:Accepted", label: "Accepted" },
    { id: "status:Published", label: "Published" },
    { id: "status:Under Review", label: "Under Review" },
    { id: "topic:Earth Observation", label: "Earth Observation" },
    { id: "topic:Physics Simulation", label: "Physics Simulation" }
  ];

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function highlightAuthor(authors) {
    return escapeHtml(authors).replace(
      /(Matey,\s*Y\.)/g,
      '<strong class="pub-author-self">$1</strong>'
    );
  }

  function dotClass(status) {
    if (status === "Accepted") return "status-dot--accepted";
    if (status === "Published") return "status-dot--published";
    return "";
  }

  function renderFilters() {
    if (!filterBar) return;
    filterBar.innerHTML = filters
      .map(
        (f) => `
      <button
        type="button"
        class="filter-pill ${f.id === activeFilter ? "active" : ""}"
        data-pub-filter="${f.id}"
        aria-pressed="${f.id === activeFilter}"
      >
        ${escapeHtml(f.label)}
      </button>`
      )
      .join("");

    filterBar.querySelectorAll("[data-pub-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeFilter = btn.getAttribute("data-pub-filter");
        renderFilters();
        renderList();
      });
    });
  }

  function matchesFilter(pub) {
    if (activeFilter.startsWith("status:")) {
      if (pub.status !== activeFilter.slice(7)) return false;
    } else if (activeFilter.startsWith("topic:")) {
      if (!pub.topics.includes(activeFilter.slice(6))) return false;
    }

    if (searchQuery) {
      const hay = `${pub.title} ${pub.authors} ${pub.venue} ${pub.year} ${pub.topics.join(" ")}`.toLowerCase();
      if (!hay.includes(searchQuery)) return false;
    }
    return true;
  }

  function renderList() {
    const items = data.publications.filter(matchesFilter);

    if (countEl) {
      countEl.textContent = `${items.length} of ${data.publications.length} works`;
    }

    if (!items.length) {
      listEl.innerHTML = `<p style="color:var(--ink-muted); padding:24px 0;">No publications match that filter.</p>`;
      return;
    }

    listEl.innerHTML = items
      .map(
        (pub) => `
      <article class="pub-entry" id="pub-${escapeHtml(pub.id)}">
        <div class="pub-year-col mono">${pub.year}</div>

        <div>
          <div class="pub-status-line">
            <span class="status-dot ${dotClass(pub.status)}"></span>
            <span>${escapeHtml(pub.statusNote || pub.status)}</span>
          </div>

          <h3 class="pub-title">${escapeHtml(pub.title)}</h3>
          <p class="pub-authors">${highlightAuthor(pub.authors)}</p>
          <p class="pub-venue"><em>${escapeHtml(pub.venue)}</em>${pub.doi ? ` &middot; <span class="mono">doi:${escapeHtml(pub.doi)}</span>` : ""}</p>

          <div class="pub-actions">
            ${
              pub.url
                ? `<a class="pub-action-link" href="${escapeHtml(pub.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(pub.urlLabel || (pub.doi ? "DOI" : "Link"))} &nearr;</a>`
                : ""
            }
            ${
              pub.posterPdf
                ? `<a class="pub-action-link" href="${escapeHtml(pub.posterPdf)}" target="_blank" rel="noopener noreferrer">Poster PDF &nearr;</a>`
                : ""
            }
            ${
              pub.github
                ? `<a class="pub-action-link" href="${escapeHtml(pub.github)}" target="_blank" rel="noopener noreferrer">GitHub &nearr;</a>`
                : ""
            }
            ${
              pub.zenodo
                ? `<a class="pub-action-link" href="${escapeHtml(pub.zenodo)}" target="_blank" rel="noopener noreferrer">Zenodo &nearr;</a>`
                : ""
            }
            ${
              pub.projectId
                ? `<button type="button" class="pub-action-link" data-open-pub-project="${escapeHtml(pub.projectId)}">Project Summary</button>`
                : ""
            }
            <button type="button" class="pub-action-link" data-toggle-bib="${escapeHtml(pub.id)}" aria-expanded="false">BibTeX</button>
            <button type="button" class="pub-action-link" data-copy-pub-bib="${escapeHtml(pub.id)}">Copy Citation</button>
          </div>

          <pre class="bibtex-drawer mono" id="bib-${escapeHtml(pub.id)}" hidden>${escapeHtml(pub.bibtex)}</pre>
        </div>
      </article>`
      )
      .join("");

    listEl.querySelectorAll("[data-open-pub-project]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (window.PortfolioProjectsUI && window.PortfolioProjectsUI.openProjectModal) {
          window.PortfolioProjectsUI.openProjectModal(btn.getAttribute("data-open-pub-project"));
        }
      });
    });

    listEl.querySelectorAll("[data-toggle-bib]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pre = document.getElementById(`bib-${btn.getAttribute("data-toggle-bib")}`);
        if (!pre) return;
        const willOpen = pre.hasAttribute("hidden");
        if (willOpen) pre.removeAttribute("hidden");
        else pre.setAttribute("hidden", "");
        btn.setAttribute("aria-expanded", String(willOpen));
      });
    });

    listEl.querySelectorAll("[data-copy-pub-bib]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const pub = data.publications.find((p) => p.id === btn.getAttribute("data-copy-pub-bib"));
        if (!pub) return;
        try {
          await navigator.clipboard.writeText(pub.bibtex);
          const orig = btn.textContent;
          btn.textContent = "Copied";
          setTimeout(() => {
            btn.textContent = orig;
          }, 1500);
        } catch {
          const pre = document.getElementById(`bib-${pub.id}`);
          if (pre) pre.removeAttribute("hidden");
        }
      });
    });
  }

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      searchQuery = searchInput.value.trim().toLowerCase();
      renderList();
    });
  }

  renderFilters();
  renderList();
})();
