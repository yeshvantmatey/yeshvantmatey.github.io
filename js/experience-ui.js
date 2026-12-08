/* ==========================================================================
   Experience Ledger, Typographic Skills Index & Closing CV/Contact
   ========================================================================== */

(() => {
  const data = window.PortfolioData;
  if (!data) return;

  const filterBar = document.getElementById("exp-filters");
  const ledgerEl = document.getElementById("experience-timeline");
  const skillsEl = document.getElementById("skills-grid");
  const cvContactEl = document.getElementById("cv-contact-grid");

  let activeType = "all";

  const groups = data.experienceGroups || [
    { id: "academic", label: "Doctoral Research & Education", filterLabel: "Education & Research" },
    { id: "industry", label: "Industry Experience", filterLabel: "Industry" },
    { id: "teaching", label: "Teaching & Mentorship", filterLabel: "Teaching" }
  ];

  const expTypes = [
    { id: "all", label: "All" },
    ...groups.map((g) => ({ id: g.id, label: g.filterLabel || g.label }))
  ];

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderExpFilters() {
    if (!filterBar) return;
    filterBar.innerHTML = expTypes
      .map(
        (t) => `
      <button
        type="button"
        class="filter-pill ${t.id === activeType ? "active" : ""}"
        data-exp-type="${t.id}"
        aria-pressed="${t.id === activeType}"
      >
        ${escapeHtml(t.label)}
      </button>`
      )
      .join("");

    filterBar.querySelectorAll("[data-exp-type]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeType = btn.getAttribute("data-exp-type");
        renderExpFilters();
        renderLedger();
      });
    });
  }

  function renderLinks(links) {
    if (!links || !links.length) return "";
    return `
      <div class="ledger-links">
        ${links
          .map((lnk) => {
            if (lnk.projectId) {
              return `<button type="button" class="pub-action-link" data-exp-project="${escapeHtml(lnk.projectId)}">${escapeHtml(lnk.label)} &rarr;</button>`;
            }
            const arrow = lnk.external ? "&nearr;" : "&uarr;";
            const attrs = lnk.external ? 'target="_blank" rel="noopener noreferrer"' : "";
            return `<a class="pub-action-link" href="${escapeHtml(lnk.href)}" ${attrs}>${escapeHtml(lnk.label)} ${arrow}</a>`;
          })
          .join("")}
      </div>`;
  }

  function renderAdvisors(advisors) {
    if (!advisors || !advisors.length) return "";
    const list = advisors
      .map((adv) => {
        const primary = `<a class="inline-person-link" href="${escapeHtml(adv.href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(adv.name)}</a>`;
        const secondary =
          adv.secondary && adv.secondary.href
            ? ` (<a class="inline-person-link" href="${escapeHtml(adv.secondary.href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(adv.secondary.label)}</a>)`
            : "";
        return primary + secondary;
      })
      .join(" &amp; ");
    return `<p class="ledger-advisors">Advised by ${list}</p>`;
  }

  function renderRow(item) {
    return `
      <article class="ledger-row">
        <div class="ledger-left">
          <span class="ledger-period mono">${escapeHtml(item.period)}</span>
          ${item.subPeriod ? `<span class="ledger-subperiod mono">${escapeHtml(item.subPeriod)}</span>` : ""}
          <span class="ledger-type mono">${escapeHtml(item.typeLabel)}</span>
          <span class="ledger-location">${escapeHtml(item.location)}</span>
        </div>

        <div>
          <h4 class="ledger-role">${escapeHtml(item.role)}</h4>
          <div class="ledger-org">${escapeHtml(item.org)}</div>
          ${renderAdvisors(item.advisors)}
          <p class="ledger-summary">${escapeHtml(item.summary)}</p>

          ${
            item.highlights && item.highlights.length
              ? `<details class="ledger-details">
                  <summary>Read details (${item.highlights.length}) &darr;</summary>
                  <ul>
                    ${item.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join("")}
                  </ul>
                </details>`
              : ""
          }

          ${renderLinks(item.links)}
        </div>
      </article>`;
  }

  function renderLedger() {
    if (!ledgerEl || !data.timeline) return;

    const visibleGroups =
      activeType === "all"
        ? groups
        : groups.filter((g) => g.id === activeType);

    ledgerEl.innerHTML = visibleGroups
      .map((group) => {
        const items = data.timeline.filter((item) => item.type === group.id);
        if (!items.length) return "";
        return `
          <div class="ledger-group">
            <div class="ledger-group-header">
              <div>
                <h3 class="ledger-group-title">${escapeHtml(group.label)}</h3>
                ${group.note ? `<p class="ledger-group-note">${escapeHtml(group.note)}</p>` : ""}
              </div>
              <span class="ledger-group-count mono">${items.length} ${items.length === 1 ? "entry" : "entries"}</span>
            </div>
            <div class="ledger-group-rows">
              ${items.map(renderRow).join("")}
            </div>
          </div>`;
      })
      .join("");

    ledgerEl.querySelectorAll("[data-exp-project]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const projectId = btn.getAttribute("data-exp-project");
        if (window.PortfolioProjectsUI && typeof window.PortfolioProjectsUI.openProjectModal === "function") {
          window.PortfolioProjectsUI.openProjectModal(projectId);
        }
      });
    });
  }

  function renderSkills() {
    if (!skillsEl || !data.skills) return;
    skillsEl.innerHTML = data.skills
      .map(
        (cat) => `
      <div class="skill-card">
        <h3 class="skill-group-title">${escapeHtml(cat.group)}</h3>
        <div class="skill-pills">
          ${cat.items.map((item) => `<span class="skill-pill">${escapeHtml(item)}</span>`).join("")}
        </div>
      </div>`
      )
      .join("");
  }

  function renderCvContact() {
    if (!cvContactEl || !data.profile) return;
    const p = data.profile;

    const cvBlock = p.cvPath
      ? `
        <div class="cv-actions">
          <a class="btn btn-primary" href="${escapeHtml(p.cvPath)}" download>Download Full CV (PDF)</a>
          <a class="btn btn-secondary" href="${escapeHtml(p.cvPath)}" target="_blank" rel="noopener noreferrer">Open PDF &nearr;</a>
        </div>`
      : `
        <p class="cv-note">
          PDF download will activate once your CV file is placed in assets/cv/ during Step 4.
        </p>`;

    const links = [
      { label: "Email", value: p.email, href: `mailto:${p.email}` },
      { label: "GitHub", value: "github.com/yeshvantmatey", href: p.github, external: true },
      { label: "Google Scholar", value: "Google Scholar Profile", href: p.scholar, external: true },
      { label: "SCIL Lab", value: "scil.ucsd.edu", href: p.labUrl, external: true },
      { label: "SCIL Profile", value: "scil.ucsd.edu/yeshvant-matey", href: p.labProfile, external: true },
      { label: "LinkedIn", value: "linkedin.com/in/yeshvant-matey", href: p.linkedin, external: true }
    ].filter((item) => Boolean(item.href));
    if (p.orcid) {
      links.push({ label: "ORCID", value: p.orcid.replace(/^https?:\/\//, ""), href: p.orcid, external: true });
    }

    cvContactEl.innerHTML = `
      <div class="closing-block">
        <p class="section-kicker" style="margin-bottom:8px;">Open to Collaborations &amp; Research Roles</p>
        <h3>Let's Build What's Next</h3>
        <p class="closing-desc">
          Interested in research collaborations, wildfire AI &amp; Earth observation discussions, or Research Scientist / Applied AI opportunities? Download my full CV or reach out directly.
        </p>
        ${cvBlock}
      </div>

      <div class="closing-block">
        <h3>Direct Links</h3>
        <p class="closing-desc">
          Explore open repositories, publications, lab profile, and correspondence channels.
        </p>
        <div class="contact-list">
          ${links
            .map(
              (row) => `
            <a class="contact-row" href="${escapeHtml(row.href)}" ${row.external ? 'target="_blank" rel="noopener noreferrer"' : ""}>
              <span class="contact-label mono">${escapeHtml(row.label)}</span>
              <span class="contact-value">${escapeHtml(row.value)} &nearr;</span>
            </a>`
            )
            .join("")}
        </div>
      </div>
    `;
  }

  renderExpFilters();
  renderLedger();
  renderSkills();
  renderCvContact();
})();
