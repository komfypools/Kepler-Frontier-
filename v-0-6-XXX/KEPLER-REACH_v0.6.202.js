(() => {
  const BASE = "https://cdn.jsdelivr.net/gh/komfypools/Kepler-Frontier-@main/v-0-6-XXX/.parts/";
  const PARTS = [
    "KEPLER-REACH_v0.6.202.js.part00",
    "KEPLER-REACH_v0.6.202.js.part01",
    "KEPLER-REACH_v0.6.202.js.part02",
    "KEPLER-REACH_v0.6.202.js.part03"
  ];
  Promise.all(PARTS.map(p => fetch(BASE + p).then(r => {
    if (!r.ok) throw new Error("part fetch " + p + " " + r.status);
    return r.text();
  }))).then(chunks => {
    const src = chunks.join("");
    const s = document.createElement("script");
    s.textContent = src;
    document.documentElement.appendChild(s);
    console.info("[KR] v0.6.202 assembled from parts", src.length);
  }).catch(err => {
    console.error("[KR] part assemble failed", err);
  });
})();
