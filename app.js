/* Interactive Quantitative Plots, Video Gallery, Speed Controls & Lightbox
 * Uses verified v8 metrics from assets/range.json (loaded via assets/data.js).
 */
(function () {
  const RAMP = ["#E6EFF9", "#B6D2F2", "#6FA6E6", "#2E75CC", "#174B94", "#0C2B5E"];
  const MARK = "#D97706";
  const SHUT = "#CBD5E1";

  function shade(p) {
    const x = Math.min(Math.max(p, 0), 1) * (RAMP.length - 1);
    const i = Math.min(Math.floor(x), RAMP.length - 2);
    const f = x - i;
    const hex = (k) => {
      const a = parseInt(RAMP[i].slice(k, k + 2), 16);
      const b = parseInt(RAMP[i + 1].slice(k, k + 2), 16);
      return Math.round(a * (1 - f) + b * f).toString(16).padStart(2, "0");
    };
    return `#${hex(1)}${hex(3)}${hex(5)}`;
  }

  function minus(v) {
    return String(v).replace("-", "−");
  }

  function pct(k, n) {
    return ((100 * k) / n).toFixed(1);
  }

  /* -------------------------------------------------------------
   * 1. Populate Authors & Affiliation from WHO_DATA
   * ----------------------------------------------------------- */
  const WHO = window.WHO_DATA || {
    course: "CSIE 5117 · Robot Perception and Learning · Group 17",
    authors: "[Author 1], [Author 2], [Author 3], [Author 4]",
    university: "National Taiwan University",
  };
  const elAuthors = document.getElementById("hero-authors");
  const elAffil = document.getElementById("hero-affil");
  const elCourse = document.getElementById("hero-course");
  if (elAuthors) elAuthors.textContent = WHO.authors;
  if (elAffil) elAffil.textContent = WHO.university;
  if (elCourse) elCourse.textContent = WHO.course;

  /* -------------------------------------------------------------
   * 2. Interactive Quantitative Plots from RANGE_DATA
   * ----------------------------------------------------------- */
  const N = window.RANGE_DATA;

  function renderPlaceMap(containerId, policyKey, onHover) {
    const P = N.place;
    const grid = P[policyKey];
    const nx = P.X.length - 1;
    const ny = P.Y.length - 1;
    const ml = 34, mr = 8, mt = 8, mb = 26;
    const pw = 216, ph = 216;
    const W = ml + pw + mr, H = mt + ph + mb;
    const cw = pw / nx, ch = ph / ny;
    const tx0 = P.X.indexOf(-P.target[0]), tx1 = P.X.indexOf(P.target[0]);
    const ty0 = P.Y.indexOf(-P.target[1]), ty1 = P.Y.indexOf(P.target[1]);

    const parts = [`<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="2D Position Map (${policyKey})">`];
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        const k = grid[j][i];
        const x = (ml + i * cw).toFixed(2);
        const y = (mt + (ny - 1 - j) * ch).toFixed(2);
        parts.push(
          `<rect class="interactive-cell place-cell" data-i="${i}" data-j="${j}" x="${x}" y="${y}" width="${cw.toFixed(2)}" height="${ch.toFixed(2)}" fill="${shade(k / P.n)}" stroke="#FFFFFF" stroke-width="0.6"/>`
        );
      }
    }
    // Target box
    parts.push(
      `<rect x="${(ml + tx0 * cw).toFixed(2)}" y="${(mt + (ny - ty1) * ch).toFixed(2)}" width="${((tx1 - tx0) * cw).toFixed(2)}" height="${((ty1 - ty0) * ch).toFixed(2)}" fill="none" stroke="${MARK}" stroke-width="2.2" pointer-events="none"/>`
    );
    // Axis ticks
    [-18, -9, -3, 0, 3, 9, 18].forEach((v) => {
      const idx = P.X.indexOf(v);
      const x = (ml + idx * cw).toFixed(1);
      parts.push(`<text x="${x}" y="${mt + ph + 14}" text-anchor="middle" font-size="9.5" fill="#475569">${minus(v)}</text>`);
    });
    [-6, -3, -1, 0, 1, 3, 6].forEach((v) => {
      const idx = P.Y.indexOf(v);
      const y = (mt + (ny - idx) * ch + 3).toFixed(1);
      parts.push(`<text x="${ml - 5}" y="${y}" text-anchor="end" font-size="9.5" fill="#475569">${minus(v)}</text>`);
    });
    parts.push(`<text x="${ml + pw / 2}" y="${H - 1}" text-anchor="middle" font-size="9.5" font-weight="600" fill="#1E293B">Axial offset (mm)</text>`);
    parts.push(`</svg>`);

    const wrap = document.getElementById(containerId);
    wrap.innerHTML = parts.join("");
    wrap.querySelectorAll(".place-cell").forEach((el) => {
      el.addEventListener("mouseenter", () => onHover(+el.dataset.i, +el.dataset.j));
      el.addEventListener("click", () => onHover(+el.dataset.i, +el.dataset.j));
    });
  }

  function renderPolarMap(containerId, policyKey, onHover) {
    const L = N.lean;
    const grid = L[policyKey];
    const nr = L.rings.length - 1;
    const ns = L.sectors;
    const W = 250, H = 250;
    const cx = 125, cy = 126, R = 96;
    const parts = [`<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Start-Tilt Polar Map (${policyKey})">`];

    for (let r = 0; r < nr; r++) {
      const r0 = (r / nr) * R;
      const r1 = ((r + 1) / nr) * R;
      for (let s = 0; s < ns; s++) {
        const a0 = (2 * Math.PI * s) / ns;
        const a1 = (2 * Math.PI * (s + 1)) / ns;
        const p = (rad, a) => `${(cx + rad * Math.cos(a)).toFixed(2)},${(cy - rad * Math.sin(a)).toFixed(2)}`;
        const d =
          r === 0
            ? `M ${cx},${cy} L ${p(r1, a0)} A ${r1.toFixed(2)},${r1.toFixed(2)} 0 0,0 ${p(r1, a1)} Z`
            : `M ${p(r0, a0)} L ${p(r1, a0)} A ${r1.toFixed(2)},${r1.toFixed(2)} 0 0,0 ${p(r1, a1)} L ${p(r0, a1)} A ${r0.toFixed(2)},${r0.toFixed(2)} 0 0,1 ${p(r0, a0)} Z`;
        const isDeep = L.deep[r][s] === 1;
        const fill = isDeep ? SHUT : shade(grid[r][s] / L.n);
        parts.push(
          `<path class="interactive-cell polar-cell" data-r="${r}" data-s="${s}" d="${d}" fill="${fill}" stroke="#FFFFFF" stroke-width="0.6"/>`
        );
      }
    }
    const rTarget = (L.rings.indexOf(L.target) / nr) * R;
    parts.push(`<circle cx="${cx}" cy="${cy}" r="${rTarget.toFixed(2)}" fill="none" stroke="${MARK}" stroke-width="2.2" pointer-events="none"/>`);

    // Angle labels
    [
      [0, cx + R + 12, cy + 3, "start"],
      [90, cx, cy - R - 8, "middle"],
      [180, cx - R - 12, cy + 3, "end"],
      [270, cx, cy + R + 16, "middle"],
    ].forEach(([deg, x, y, anchor]) => {
      parts.push(`<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="10" fill="#475569">${deg}°</text>`);
    });
    // Ring radius labels
    [1, 12, 42].forEach((deg) => {
      const rad = (L.rings.indexOf(deg) / nr) * R;
      const lx = (cx + (rad + 4) * Math.cos(0.42)).toFixed(1);
      const ly = (cy - (rad + 4) * Math.sin(0.42)).toFixed(1);
      parts.push(`<text x="${lx}" y="${ly}" font-size="9.5" font-weight="700" fill="#1E293B" paint-order="stroke" stroke="#FFFFFF" stroke-width="2.6" pointer-events="none">${deg}°</text>`);
    });
    parts.push(`</svg>`);

    const wrap = document.getElementById(containerId);
    wrap.innerHTML = parts.join("");
    wrap.querySelectorAll(".polar-cell").forEach((el) => {
      el.addEventListener("mouseenter", () => onHover(+el.dataset.r, +el.dataset.s));
      el.addEventListener("click", () => onHover(+el.dataset.r, +el.dataset.s));
    });
  }

  function renderStrip(containerId, key, unit, ticks) {
    const B = N[key];
    const m = B.edges.length - 1;
    const W = 310, H = 68;
    const x0 = 50, pw = 216, cw = pw / m, bh = 16;
    const t0 = B.edges.indexOf(-B.upto), t1 = B.edges.indexOf(B.upto);
    const pctCtrl = Math.round((100 * B.inside.ctrl[0]) / B.inside.ctrl[1]);
    const pctOurs = Math.round((100 * B.inside.exact[0]) / B.inside.exact[1]);

    const parts = [`<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Single-axis strip ${key}">`];
    parts.push(`<text x="${x0 - 6}" y="15" text-anchor="end" font-size="10" font-weight="600" fill="#475569">Ctrl Only</text>`);
    parts.push(`<text x="${x0 - 6}" y="35" text-anchor="end" font-size="10" font-weight="700" fill="#1B3B6F">Ours</text>`);

    for (let i = 0; i < m; i++) {
      const x = (x0 + i * cw).toFixed(2);
      parts.push(`<rect class="interactive-cell strip-cell" data-key="${key}" data-i="${i}" x="${x}" y="3" width="${cw.toFixed(2)}" height="${bh}" fill="${shade(B.ctrl[i] / B.n[i])}" stroke="#FFFFFF" stroke-width="0.6"/>`);
      parts.push(`<rect class="interactive-cell strip-cell" data-key="${key}" data-i="${i}" x="${x}" y="23" width="${cw.toFixed(2)}" height="${bh}" fill="${shade(B.exact[i] / B.n[i])}" stroke="#FFFFFF" stroke-width="0.6"/>`);
    }
    parts.push(`<rect x="${(x0 + t0 * cw).toFixed(2)}" y="2" width="${((t1 - t0) * cw).toFixed(2)}" height="${bh * 2 + 6}" fill="none" stroke="${MARK}" stroke-width="2" pointer-events="none"/>`);
    parts.push(`<text x="${x0 + pw + 7}" y="15" font-size="10.5" font-weight="600" fill="#475569">${pctCtrl}%</text>`);
    parts.push(`<text x="${x0 + pw + 7}" y="35" font-size="10.5" font-weight="700" fill="#1B3B6F">${pctOurs}%</text>`);

    ticks.forEach((v, idx) => {
      const ti = B.edges.indexOf(v);
      const x = (x0 + ti * cw).toFixed(1);
      const label = idx === ticks.length - 1 ? `${minus(v)}${unit}` : minus(v);
      parts.push(`<text x="${x}" y="56" text-anchor="middle" font-size="9.5" fill="#475569">${label}</text>`);
    });
    parts.push(`</svg>`);

    const wrap = document.getElementById(containerId);
    wrap.innerHTML = parts.join("");
    wrap.querySelectorAll(".strip-cell").forEach((el) => {
      el.addEventListener("mouseenter", () => {
        const i = +el.dataset.i;
        const readout = document.getElementById("strip-readout");
        const lo = minus(B.edges[i]), hi = minus(B.edges[i + 1]);
        const nameMap = { along: "Axial Shift", side: "Sideways Shift", turn: "Yaw Rotation" };
        readout.innerHTML =
          `<span><strong>${nameMap[key]}</strong> [${lo}, ${hi}]${unit}</span>` +
          `<span>Controller Only: <strong>${B.ctrl[i]}/${B.n[i]}</strong> (${pct(B.ctrl[i], B.n[i])}%) &ensp;·&ensp; Agent-in-Loop: <strong>${B.exact[i]}/${B.n[i]}</strong> (${pct(B.exact[i], B.n[i])}%)</span>`;
      });
    });
  }

  if (N) {
    const placeReadout = document.getElementById("place-readout");
    const onPlaceHover = (i, j) => {
      document.querySelectorAll(".place-cell.hovered").forEach((el) => el.classList.remove("hovered"));
      document.querySelectorAll(`.place-cell[data-i="${i}"][data-j="${j}"]`).forEach((el) => el.classList.add("hovered"));
      const P = N.place;
      const kc = P.ctrl[j][i], ke = P.exact[j][i];
      placeReadout.innerHTML =
        `<span>Axial <strong>[${minus(P.X[i])}, ${minus(P.X[i + 1])}] mm</strong> · Sideways <strong>[${minus(P.Y[j])}, ${minus(P.Y[j + 1])}] mm</strong></span>` +
        `<span>Ctrl Only: <strong>${kc}/${P.n}</strong> (${pct(kc, P.n)}%) &ensp;·&ensp; Ours: <strong>${ke}/${P.n}</strong> (${pct(ke, P.n)}%)</span>`;
    };
    renderPlaceMap("map-place-ctrl", "ctrl", onPlaceHover);
    renderPlaceMap("map-place-ours", "exact", onPlaceHover);

    const polarReadout = document.getElementById("polar-readout");
    const onPolarHover = (r, s) => {
      document.querySelectorAll(".polar-cell.hovered").forEach((el) => el.classList.remove("hovered"));
      document.querySelectorAll(`.polar-cell[data-r="${r}"][data-s="${s}"]`).forEach((el) => el.classList.add("hovered"));
      const L = N.lean;
      const a0 = ((360 * s) / L.sectors).toFixed(1), a1 = ((360 * (s + 1)) / L.sectors).toFixed(1);
      if (L.deep[r][s] === 1) {
        polarReadout.innerHTML =
          `<span>Tilt <strong>[${L.rings[r]}°, ${L.rings[r + 1]}°]</strong> · Azimuth <strong>[${a0}°, ${a1}°]</strong></span>` +
          `<span><strong>Infeasible start</strong> (pencil intersects finger geometry)</span>`;
      } else {
        const kc = L.ctrl[r][s], ke = L.exact[r][s];
        polarReadout.innerHTML =
          `<span>Tilt <strong>[${L.rings[r]}°, ${L.rings[r + 1]}°]</strong> · Azimuth <strong>[${a0}°, ${a1}°]</strong></span>` +
          `<span>Ctrl Only: <strong>${kc}/${L.n}</strong> (${pct(kc, L.n)}%) &ensp;·&ensp; Ours: <strong>${ke}/${L.n}</strong> (${pct(ke, L.n)}%)</span>`;
      }
    };
    renderPolarMap("map-polar-ctrl", "ctrl", onPolarHover);
    renderPolarMap("map-polar-ours", "exact", onPolarHover);

    renderStrip("strip-along", "along", " mm", [-18, -3, 0, 3, 18]);
    renderStrip("strip-side", "side", " mm", [-6, -1, 0, 1, 6]);
    renderStrip("strip-turn", "turn", "°", [-43, -3, 0, 3, 43]);
  }

  /* -------------------------------------------------------------
   * 3. Curated Video Gallery (verified metadata from catalog.js)
   * ----------------------------------------------------------- */
  const GALLERY = {
    sequences: {
      description: "One simulated pencil carries continuously through each sequence without a reset. Clocks show simulated time.",
      items: [
        {
          id: "four-tricks",
          title: "All Four Tricks on One Pencil",
          tag: "T → C → S → P · 12.63 s",
          method: "After physical preparation, the early ThumbAround catch feeds into a feedback controller for Charge, followed by a regrip into Sonic and a tilted return into FingerPass.",
          result: "First handoff occurs at 0.57 s; all four tricks complete continuously without dropping or resetting.",
        },
        {
          id: "catch-for-sonic",
          title: "Anticipatory Catch for the Next Trick",
          tag: "C → P → T → S · 13.16 s",
          method: "Knowing Sonic follows ThumbAround, the planner selects a late-entry feedback catch aligned for the upcoming Sonic transfer.",
          result: "The default catch holds the pencil but misaligns Sonic; the selected catch completes all four moves.",
        },
        {
          id: "nine-tricks",
          title: "Nine-Trick Continuous Chain",
          tag: "S → P → P → C → C → P → P → T → S",
          method: "Combines index–middle returns between passes, physical regrips into Charge, and learned feedback for the final ThumbAround-to-Sonic transition.",
          result: "Demonstrates sustained multi-trick chaining over 34.96 s of simulated manipulation.",
        },
        {
          id: "thirteen-tricks",
          title: "Thirteen Tricks with a 10 s Pause",
          tag: "6 Charges → Sonic → 6 Passes",
          method: "Executes six Classic Charges, a Sonic, and three FingerPass cycles, pauses for 10 s of steering, then regrips from the live catch to complete three more cycles.",
          result: "All 24 finger transfers finish at 67.27 s, followed by a final holding stability test.",
        },
      ],
    },
    individual: {
      description: "Each individual trick starts from its own prepared grip. Dual views show real-time motion followed by a quarter-speed replay.",
      items: [
        {
          id: "thumbaround",
          title: "ThumbAround",
          tag: "344.1° peak · 4.49 s hold",
          method: "Prepares a stable pinch, settles for 150 ms, and applies launch and catch commands on the 22-DoF Sharpa Wave hand.",
          result: "Follow the blue cap around the thumb: peaks at 344.1°, settles at 305.1°, and holds control for 4.49 s.",
        },
        {
          id: "charge",
          title: "Classic Charge",
          tag: "364.7° · 24.6° cone",
          method: "Middle and ring fingers continuously drive conical shaft rotation inside a single inter-finger slot.",
          result: "Completes a 364.7° continuous turn with a 24.6° mean cone half-angle.",
        },
        {
          id: "sonic",
          title: "Sonic",
          tag: "374.1° · 77 ms bridge",
          method: "Opens from a Charge grip and sweeps the pencil behind the middle finger during a level transfer.",
          result: "Forms a 77 ms index–ring bridge and lands cleanly in the index–middle slot (374.1° clockwise turn).",
        },
        {
          id: "fingerpass",
          title: "FingerPass",
          tag: "4 transfers · 4.23 s",
          method: "Closed-loop feedback steers the shaft smoothly across adjacent inter-finger slots and back.",
          result: "Travels index–middle → middle–ring → ring–little and returns with all four transfers passing in 4.23 s.",
        },
      ],
    },
    visual: {
      description: "Independent closed-loop students running from RGB cameras, fingertip touch sensors, and joint encoders—with zero privileged simulator state.",
      items: [
        {
          id: "visual-thumb",
          title: "Visuotactile ThumbAround",
          tag: "122/192 early catches",
          method: "Student selects launch and 150 ms catch from camera + tactile observations under a +2.14 mm shifted start at 40° wrist pitch.",
          result: "Qualifies catch after 50 ms and sustains controlled grasp across the evaluation window.",
        },
        {
          id: "visual-charge",
          title: "Visuotactile Classic Charge",
          tag: "304/320 passed",
          method: "After two DAgger rounds, fresh colored-cap centroids and fingertip forces drive closed-loop corrections on eight finger targets.",
          result: "Completes a 369.1° turn with continuous middle–ring contact.",
        },
        {
          id: "visual-sonic",
          title: "Visuotactile Sonic",
          tag: "202/224 passed",
          method: "Adjusts nine joint targets during ticks 20–61 of the handoff behind the middle finger after two DAgger rounds.",
          result: "Completes a 368° Sonic transfer from a shifted opening grip.",
        },
        {
          id: "visual-pass",
          title: "Visuotactile FingerPass",
          tag: "48/96 passed",
          method: "After three DAgger rounds, cap measurements and joint readings correct a reference FingerPass trajectory across all four exchanges.",
          result: "Completes all four transfers and final hold in 4.23 s.",
        },
      ],
    },
    repositioning: {
      description: "Catching a pencil, recovering into a launchable grip, and executing the next trick are distinct challenges.",
      items: [
        {
          id: "balance-spin",
          title: "Recovery for Repeated ThumbAround",
          tag: "2 spins + 10 s hold",
          method: "Spins from a −3 mm start, stabilizes pressure through a 10 s idle wait, then executes a 510 ms grip adjustment for the second launch.",
          result: "Both launches and returns succeed continuously without resetting.",
        },
        {
          id: "steer-pass",
          title: "Steering Before Next FingerPass",
          tag: "400 ms return · 0.18× inset",
          method: "Return controller adjusts 13 finger targets from observed state while steering wrist pitch between −5° and +4°.",
          result: "Longest gap without finger contact is 10 ms; ends with a 0.18× slow-motion replay of the regrip.",
        },
        {
          id: "shared-correction",
          title: "Shared Correction for Two Branch Orders",
          tag: "Two live branches",
          method: "After a 60 ms disturbance, a single 40 ms linear policy stabilizes the grip before branching into Sonic→FingerPass (left) or FingerPass→Sonic (right).",
          result: "Both branches succeed from the same recovered state where the earlier controller failed.",
        },
        {
          id: "visual-regrip",
          title: "Vision-Based Regrip Selection",
          tag: "49/72 full completions",
          method: "Classifier reads aligned RGB camera views after steering and chooses among six candidate regrip strategies.",
          result: "Selected regrip reaches launch on 61/72 requests and completes full FingerPass on 49/72.",
        },
      ],
    },
  };

  let currentGallerySpeed = 1.0;

  function renderGallery(tabKey) {
    const data = GALLERY[tabKey];
    const descEl = document.getElementById("gallery-desc");
    const gridEl = document.getElementById("gallery-grid");
    if (!data || !gridEl) return;
    descEl.textContent = data.description;
    gridEl.innerHTML = data.items
      .map(
        (item) => `
      <article class="video-card">
        <video controls muted loop playsinline preload="metadata" poster="assets/posters/${item.id}.jpg" data-gallery-video>
          <source src="assets/videos/${item.id}.mp4" type="video/mp4">
        </video>
        <div class="video-meta">
          <div class="video-head">
            <h4 class="video-title">${item.title}</h4>
            <span class="video-tag">${item.tag}</span>
          </div>
          <p class="video-body">${item.method}</p>
          <p class="video-result">${item.result}</p>
        </div>
      </article>`
      )
      .join("");
    gridEl.querySelectorAll("video").forEach((v) => {
      v.playbackRate = currentGallerySpeed;
    });
  }

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderGallery(btn.dataset.tab);
    });
  });
  renderGallery("sequences");

  /* -------------------------------------------------------------
   * 4. Playback Speed Controls (Teaser + Gallery + Failures)
   * ----------------------------------------------------------- */
  document.querySelectorAll("[data-speed-target]").forEach((group) => {
    const target = group.dataset.speedTarget;
    group.querySelectorAll(".speed-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const rate = parseFloat(btn.dataset.rate);
        group.querySelectorAll(".speed-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        if (target === "teaser") {
          const v = document.getElementById("teaser-video");
          if (v) v.playbackRate = rate;
        } else if (target === "gallery") {
          currentGallerySpeed = rate;
          document.querySelectorAll("[data-gallery-video]").forEach((v) => {
            v.playbackRate = rate;
          });
        } else if (target === "failures") {
          document.querySelectorAll("[data-failure-video]").forEach((v) => {
            v.playbackRate = rate;
          });
        }
      });
    });
  });

  /* -------------------------------------------------------------
   * 5. Click-to-Zoom Lightbox for Vector Diagrams & Poster
   * ----------------------------------------------------------- */
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCap = document.getElementById("lightbox-cap");
  const lightboxClose = document.getElementById("lightbox-close");

  function closeLightbox() {
    lightbox.classList.remove("open");
    lightboxImg.src = "";
  }

  document.querySelectorAll("[data-zoom-src]").forEach((el) => {
    el.addEventListener("click", () => {
      lightboxImg.src = el.dataset.zoomSrc;
      lightboxImg.alt = el.dataset.zoomCap || "";
      lightboxCap.textContent = el.dataset.zoomCap || "";
      lightbox.classList.add("open");
    });
  });

  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && lightbox && lightbox.classList.contains("open")) closeLightbox();
  });

  /* -------------------------------------------------------------
   * 6. Copy BibTeX Button
   * ----------------------------------------------------------- */
  const copyBtn = document.getElementById("copy-bibtex");
  const bibtexEl = document.getElementById("bibtex-code");
  if (copyBtn && bibtexEl) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(bibtexEl.textContent.trim());
        copyBtn.textContent = "Copied!";
        setTimeout(() => {
          copyBtn.textContent = "Copy BibTeX";
        }, 1800);
      } catch {
        const range = document.createRange();
        range.selectNodeContents(bibtexEl);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      }
    });
  }
})();
