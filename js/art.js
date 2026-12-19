// Built-in food illustrations (SVG), so the site works without any photos.
const ART = (() => {
  const defs = `<defs>
    <radialGradient id="crust" cx="40%" cy="30%" r="75%">
      <stop offset="0" stop-color="#f4c56a"/><stop offset=".55" stop-color="#d48a2e"/><stop offset="1" stop-color="#8f4f17"/>
    </radialGradient>
    <radialGradient id="choc" cx="40%" cy="30%" r="75%">
      <stop offset="0" stop-color="#9a5a37"/><stop offset="1" stop-color="#3f1f10"/>
    </radialGradient>
  </defs>`;

  const plate = `<ellipse cx="104" cy="112" rx="92" ry="86" fill="#6b4520" opacity=".13"/>
    <circle cx="100" cy="100" r="90" fill="#fffdf8"/>
    <circle cx="100" cy="100" r="68" fill="none" stroke="#eadfce" stroke-width="2"/>`;

  // scattered crumbs; fixed positions so every render looks the same
  const crumbs = (cx, cy, w, h) => Array.from({ length: 40 }, (_, i) => {
    const a = i * 2.4, r = Math.sqrt((i + 1) / 42);
    return `<circle cx="${(cx + Math.cos(a) * r * w).toFixed(1)}" cy="${(cy + Math.sin(a) * r * h).toFixed(1)}" r="${1 + (i % 3) * .6}" fill="${i % 2 ? "#ffdc8f" : "#a8601d"}" opacity=".75"/>`;
  }).join("");

  const roll = (y, angle) => `<g transform="rotate(${angle} 100 ${y})">
    <rect x="34" y="${y - 21}" width="132" height="42" rx="21" fill="url(#crust)"/>
    ${crumbs(100, y, 58, 17)}</g>`;

  const food = {
    roll: roll(80, -28) + roll(122, -22),
    cutlet: `<ellipse cx="82" cy="92" rx="44" ry="33" fill="url(#crust)" transform="rotate(-25 82 92)"/>${crumbs(82, 92, 37, 26)}
      <ellipse cx="124" cy="118" rx="42" ry="31" fill="url(#crust)" transform="rotate(20 124 118)"/>${crumbs(124, 118, 35, 24)}`,
    samosa: `<path d="M48 126 L90 52 Q95 45 101 53 L132 122 Q90 144 48 126Z" fill="url(#crust)"/>${crumbs(92, 105, 24, 24)}
      <path d="M94 150 L128 92 Q133 85 139 93 L164 146 Q130 164 94 150Z" fill="url(#crust)"/>${crumbs(130, 134, 18, 17)}`,
    // fries fanned out of a red carton
    fries: Array.from({ length: 11 }, (_, i) =>
      `<rect x="96" y="${42 + (i % 3) * 9}" width="9" height="75" rx="2" fill="${i % 2 ? "#f6c654" : "#e3a12f"}" transform="rotate(${(i - 5) * 7} 100 140)"/>`).join("") +
      `<path d="M62 98q38 22 76 0l-12 56H74z" fill="#b5472f"/>`,
    cupcake: `<path d="M64 106h72l-11 46H75z" fill="url(#choc)"/>
      <path d="M58 108c-6-20 12-28 20-27 0-22 44-22 44 0 14-2 27 9 20 27z" fill="#fbefd9"/>
      <circle cx="100" cy="60" r="10" fill="#b83b34"/>`,
    coffee: `<path d="M148 84c28-4 28 36 0 34" fill="none" stroke="#f1e8da" stroke-width="11"/>
      <circle cx="96" cy="100" r="54" fill="#f6efe3"/><circle cx="96" cy="100" r="44" fill="#a9672f"/>
      <path d="M96 128C54 100 74 66 96 86c22-20 42 14 0 42z" fill="#f3ddb8"/>`,
    juice: `<circle cx="100" cy="100" r="52" fill="#eef4dc"/><circle cx="100" cy="100" r="43" fill="#cfdf6a"/>
      <g transform="translate(128 66)"><circle r="27" fill="#8fb43a"/><circle r="21" fill="#e6f0a0"/>
      <path d="M-21 0H21M0-21V21M-15-15L15 15M15-15L-15 15" stroke="#fbfde8" stroke-width="2"/></g>
      <path d="M92 108L48 40" stroke="#c4703c" stroke-width="7" stroke-linecap="round"/>`
  };

  return {
    // gradients live in one hidden SVG so every illustration can share them
    install() {
      document.body.insertAdjacentHTML("afterbegin",
        `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${defs}</svg>`);
    },
    draw: type => `<svg viewBox="0 0 200 200" aria-hidden="true">${plate}${food[type] || food.roll}</svg>`
  };
})();
