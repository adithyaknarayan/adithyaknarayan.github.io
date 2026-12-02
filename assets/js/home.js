// Home page behaviour: theme toggle, sticky-nav border, hover-play GIFs, scroll reveal, pixel sprites.
(() => {
  const root = document.documentElement,
    t = document.getElementById("toggle");
  // Light by default. The choice is shared with the rest of the site (al-folio's theme.js reads the same key).
  t.onclick = () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    localStorage.setItem("theme", next);
  };
  const nav = document.getElementById("nav");
  addEventListener("scroll", () => nav.classList.toggle("scrolled", scrollY > 8), { passive: true });
  document.querySelectorAll(".media").forEach((m) => {
    m.style.backgroundImage = `url(${m.dataset.poster})`;
    if (!m.dataset.gif) return;
    const card = m.closest(".card");
    card.addEventListener("mouseenter", () => (m.style.backgroundImage = `url(${m.dataset.gif})`));
    card.addEventListener("mouseleave", () => (m.style.backgroundImage = `url(${m.dataset.poster})`));
  });
  const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add("in")), { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  // ---- 8-bit sprites: text maps -> crisp inline SVG ----
  const PAL = { "#": "var(--ink)", g: "var(--faint)", r: "var(--accent)", w: "var(--chip)" };
  const svgFrame = (rows, cls) => {
    let out = `<g class="${cls}">`;
    rows.forEach((row, y) =>
      [...row].forEach((c, x) => {
        if (PAL[c]) out += `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${PAL[c]}"/>`;
      })
    );
    return out + "</g>";
  };
  const overlay = (base, over) =>
    base.map((row, y) =>
      [...row].map((c, x) => (over[y] && over[y][x] && over[y][x] !== "." ? over[y][x] : over[y] && over[y][x] === " " ? "." : c)).join("")
    );
  const blank = (w, h) => Array.from({ length: h }, () => ".".repeat(w));
  const dotLine = (rows, x0, y0, x1, y1, phase, ch) => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) {
      if ((i + phase) % 2) continue;
      const x = Math.round(x0 + ((x1 - x0) * i) / n),
        y = Math.round(y0 + ((y1 - y0) * i) / n);
      rows[y] = rows[y].slice(0, x) + ch + rows[y].slice(x + 1);
    }
    return rows;
  };

  const SPRITES = {
    mic: {
      w: 16,
      frames: (() => {
        const body = [
          "................",
          "....####........",
          "...#wwww#.......",
          "...#wggw#.......",
          "...#wwww#.......",
          "...#wggw#.......",
          "...#wwww#.......",
          "...#wggw#.......",
          "...######.......",
          "..#......#......",
          "..#......#......",
          "...#....#.......",
          "....####........",
          "......#.........",
          "......#.........",
          "....#####.......",
        ];
        const bars = (hs) => {
          const r = blank(16, 16);
          hs.forEach((h, i) => {
            const x = 11 + i * 2;
            for (let y = 6 - Math.floor(h / 2); y < 6 - Math.floor(h / 2) + h; y++) r[y] = r[y].slice(0, x) + "r" + r[y].slice(x + 1);
          });
          return r;
        };
        return [overlay(body, bars([3, 5, 2])), overlay(body, bars([5, 2, 4]))];
      })(),
    },
    camera: {
      w: 16,
      frames: (() => {
        const base = [
          "................",
          "................",
          "..###..........g",
          ".#######.....gg.",
          ".#wwwww#...gg...",
          ".#w###w##gg.....",
          ".#w#g#w##.......",
          ".#w###w##gg.....",
          ".#wwwww#...gg...",
          ".#######.....gg.",
          "...............g",
          "................",
        ];
        const flash = blank(16, 12);
        flash[0] = "..r.r...........";
        flash[1] = "...r............";
        flash[2] = "..rrr...........";
        const lens = blank(16, 12);
        lens[6] = "....r...........";
        return [base, overlay(overlay(base, flash), lens)];
      })(),
    },
    robot: {
      w: 16,
      frames: (() => {
        const base = [
          "................",
          "................",
          "...........###..",
          "..#########ww#..",
          "..#wwwwwwww###..",
          "..###########...",
          "..#.#....#.#....",
          "..#.#....#.#....",
          ".##.##..##.##...",
          "..........gggggg",
          "..........g.....",
          "gggggggggggggggg",
        ];
        const lift = [...base];
        lift[6] = "..#.#....#..#...";
        lift[7] = "..#.#....#...#..";
        lift[8] = ".##.##..##..##..";
        return [base, lift];
      })(),
    },
    cloud: {
      w: 14,
      frames: [0, 1].map((ph) => {
        let r = blank(14, 15);
        const V = { t: [6, 0], lt: [0, 3], rt: [12, 3], c: [6, 6], lb: [0, 11], rb: [12, 11], b: [6, 14] };
        [
          ["t", "lt"],
          ["t", "rt"],
          ["lt", "c"],
          ["rt", "c"],
          ["lt", "lb"],
          ["rt", "rb"],
          ["c", "b"],
          ["lb", "b"],
          ["rb", "b"],
        ].forEach(([a, b]) => dotLine(r, ...V[a], ...V[b], ph, a === "c" || b === "c" ? "g" : "#"));
        Object.values(V).forEach(([x, y]) => (r[y] = r[y].slice(0, x) + "r" + r[y].slice(x + 1)));
        return r;
      }),
    },
    mug: {
      w: 14,
      idle: true,
      frames: (() => {
        const cup = [
          "..............",
          "..............",
          "..............",
          "..............",
          ".##########...",
          ".#wwwwwwww#...",
          ".#wrrwwwww###.",
          ".#wrrwwwww#.#.",
          ".#wwwwwwww#.#.",
          ".#wwwwwwww###.",
          ".#wwwwwwww#...",
          "..########....",
          "gggggggggggg..",
        ];
        const s1 = blank(14, 13);
        s1[0] = "...g...g......";
        s1[1] = "....g...g.....";
        s1[2] = "...g...g......";
        const s2 = blank(14, 13);
        s2[0] = "....g...g.....";
        s2[1] = "...g...g......";
        s2[2] = "....g...g.....";
        return [overlay(cup, s1), overlay(cup, s2)];
      })(),
    },
  };

  const PX = 3; // one pixel size for every sprite, so they share a grid
  const trim = (frames) => {
    let x0 = 1e9,
      x1 = -1,
      y0 = 1e9,
      y1 = -1;
    frames.forEach((f) =>
      f.forEach((row, y) =>
        [...row].forEach((c, x) => {
          if (PAL[c]) {
            x0 = Math.min(x0, x);
            x1 = Math.max(x1, x);
            y0 = Math.min(y0, y);
            y1 = Math.max(y1, y);
          }
        })
      )
    );
    return frames.map((f) => f.slice(y0, y1 + 1).map((r) => r.slice(x0, x1 + 1)));
  };
  document.querySelectorAll("[data-sprite]").forEach((el) => {
    const sp = SPRITES[el.dataset.sprite];
    const fr = trim(sp.frames);
    const w = fr[0][0].length,
      h = fr[0].length;
    el.setAttribute("aria-hidden", "true");
    el.style.width = w * PX + "px";
    el.dataset.h = h * PX;
    el.innerHTML = `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${svgFrame(fr[0], "f0")}${svgFrame(fr[1], "f1")}</svg>`;
  });
  // vertically centre each sprite on its heading's x-height band (cap-height centre reads as "aligned")
  const alignSprites = () =>
    document.querySelectorAll("[data-sprite]").forEach((el) => {
      const box = el.parentElement,
        hd = box.querySelector("h1, h2");
      if (!hd) return;
      const b = box.getBoundingClientRect(),
        r = hd.getBoundingClientRect();
      const fs = parseFloat(getComputedStyle(hd).fontSize);
      // text box centre sits slightly below the visual centre of capitals; nudge up by ~6% of font size
      const centre = r.top - b.top + r.height / 2 - fs * 0.06;
      el.style.top = Math.round(centre - el.dataset.h / 2) + "px";
    });
  alignSprites();
  addEventListener("resize", alignSprites);
  document.fonts && document.fonts.ready.then(alignSprites);
})();
