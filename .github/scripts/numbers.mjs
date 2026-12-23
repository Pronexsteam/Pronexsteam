// The numbers under the projects: stars, downloads and releases of Deviload, drawn as an SVG with digits that roll in.
import { readFileSync, writeFileSync } from "node:fs";
const REPO = "Pronexsteam/deviload", { big, small } = JSON.parse(readFileSync(new URL("./glyphs.json", import.meta.url)));
const ask = async path => { const r = await fetch(`https://api.github.com/repos/${REPO}${path}`, { headers: { accept: "application/vnd.github+json", ...(process.env.GITHUB_TOKEN ? { authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}) } }); if (!r.ok) throw new Error(`${path}: ${r.status}`); return r.json(); };
const stars = (await ask("")).stargazers_count; let downloads = 0, releases = 0;
for (let page = 1; ; page++) { const some = await ask(`/releases?per_page=100&page=${page}`); releases += some.length; for (const one of some) for (const file of one.assets) if (/\.(exe|zip|deb|rpm|dmg|gz|ipa|AppImage)$/.test(file.name)) downloads += file.download_count; if (some.length < 100) break; }
const W = 846, H = 136, SIZE = 56, STEP = 64, items = [[stars, "stars on Deviload"], [downloads, "downloads"], [releases, "releases"]];
const wide = Math.max(..."0123456789".split("").map(d => big[d][0])) * SIZE / 1000;
const label = (text, x, y, size) => { let at = 0, out = ""; for (const c of text) { const [w, d] = small[c]; if (d) out += `<path transform="translate(${at} 0)" d="${d}"/>`; at += w; } return `<g class="dim" transform="translate(${(x - at * size / 2000).toFixed(1)} ${y}) scale(${size / 1000})">${out}</g>`; };
const draw = (ink, dim) => {
  let body = "", n = 0;
  items.forEach(([value, text], i) => {
    const x = W * (i + .5) / items.length, digits = String(value), gap = 11; let groups = digits.length > 3 ? 1 : 0, total = digits.length * wide + groups * gap, at = x - total / 2;
    [...digits].forEach((d, j) => {
      if (groups && digits.length - j === 3) at += gap;
      body += `<g transform="translate(${at.toFixed(1)} 62)" clip-path="url(#w)"><g class="roll" style="--to:${-STEP * +d}px;animation-delay:${(.15 + n++ * .07).toFixed(2)}s">${"0123456789".split("").map((g, k) => `<use href="#d${g}" x="${((wide - big[g][0] * SIZE / 1000) / 2).toFixed(1)}" y="${k * STEP}"/>`).join("")}</g></g>`; at += wide;
    });
    body += label(text, x, 104, 24);
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${stars} stars, ${downloads} downloads, ${releases} releases"><style>.roll{fill:${ink};transform:translateY(var(--to));animation:roll 1.6s cubic-bezier(.16,1,.3,1) backwards}.dim{fill:${dim}}@keyframes roll{from{transform:translateY(0)}}@media (prefers-reduced-motion:reduce){.roll{animation:none}}</style><defs><clipPath id="w"><rect x="-1" y="-42" width="${(wide + 2).toFixed(1)}" height="52"/></clipPath>${"0123456789".split("").map(d => `<g id="d${d}"><path transform="scale(${SIZE / 1000})" d="${big[d][1]}"/></g>`).join("")}</defs>${body}</svg>\n`;
};
writeFileSync("art/numbers-dark.svg", draw("#f0eae2", "#91949c")); writeFileSync("art/numbers-light.svg", draw("#18161c", "#69686f")); console.log(stars, downloads, releases);
