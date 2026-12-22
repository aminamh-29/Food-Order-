// Small drawn icons for "Browse By Category". The first name match wins.
const categoryIcon = (() => {
  const glass = (drink, extra = "") => `<path d="M14 14h20l-3 28H17z" fill="#fff"/><path d="M15.2 21h17.6L31 42H17z" fill="${drink}"/>${extra}<path d="M27 21 33 5h6" fill="none"/>`;
  const slice = fill => `<circle cx="14" cy="15" r="7" fill="${fill}"/><path d="M14 8v14M7 15h14" fill="none"/>`;
  const ICONS = [
    [/lemon|lime(?! soda)/i, glass("#cfe36a", slice("#f4e04d"))],
    [/mojito/i, glass("#9fd8a8", `<path d="M14 14C6 14 6 5 6 5s9 0 8 9z" fill="#4e9a45"/><path d="M19 27h6v6h-6z" fill="#fff"/>`)],
    [/soda/i, glass("#f2a0a0", `<g fill="#fff" stroke="none"><circle cx="21" cy="28" r="2"/><circle cx="27" cy="34" r="2.5"/><circle cx="22" cy="37" r="1.5"/></g>`)],
    [/juice/i, glass("#f79a2e", slice("#f9b233"))],
    [/shake/i, glass("#e9b7a0", `<path d="M13 15c-2-6 5-8 7-5 1-6 11-5 10 0 5-2 7 3 5 5z" fill="#fff4e2"/><circle cx="21" cy="7" r="3" fill="#c8323c"/>`)],
    [/avil/i, `<path d="M11 20h26l-4 23H15z" fill="#e8cfa6"/><path d="M9 20c1-9 9-11 15-11s14 2 15 11z" fill="#c9975a"/><g fill="#7a3f22" stroke="none"><circle cx="18" cy="16" r="2"/><circle cx="26" cy="13" r="2"/><circle cx="31" cy="17" r="2"/></g>`],
    [/falooda/i, `<path d="M13 14h22l-8 22h-6z" fill="#f6b8c4"/><path d="M17 25h14l-4 11h-6z" fill="#fff4e2"/><path d="M24 36v7M16 43h16" fill="none"/><circle cx="24" cy="11" r="7" fill="#fbe3a1"/><circle cx="24" cy="4" r="2.5" fill="#c8323c"/>`],
    [/chocolate|ice ?cream|dessert/i, `<path d="M15 23h18L24 45z" fill="#d99a4e"/><circle cx="18" cy="19" r="8" fill="#7a3f22"/><circle cx="30" cy="19" r="8" fill="#f6b8c4"/><circle cx="24" cy="11" r="8" fill="#fbe3a1"/>`],
    [/burger/i, `<path d="M7 21C8 6 40 6 41 21z" fill="#e8a23d"/><path d="M6 26q4-5 9 0t9 0 9 0 9 0" fill="#6fae46"/><rect x="7" y="28" width="34" height="6" rx="3" fill="#8a4523"/><path d="M8 36h32c0 8-32 8-32 0z" fill="#e8a23d"/>`],
    [/shawarma|roll|wrap/i, `<path d="M10 16 30 44c7 1 11-5 9-9L27 9z" fill="#eec985"/><path d="M9 17c-2-8 14-15 19-8 3 5-14 14-19 8z" fill="#a8572a"/><path d="M13 14q4-5 8-2t5-3" fill="none" stroke="#6fae46" stroke-width="3"/><path d="m22 33 14-7M27 40l12-6" fill="none"/>`],
    [/chicken/i, `<path d="M29 7c10 0 15 11 8 18-5 5-10 3-14 6l-6-6c3-5 1-9 4-13 2-3 5-5 8-5z" fill="#d9822b"/><path d="m17 25 6 6-8 8c1 4-4 7-6 3-4-2-1-7 3-6z" fill="#fff4e2"/>`],
    [/sandwich/i, `<path d="M5 30 24 8l19 22z" fill="#f0cf8e"/><path d="M5 30h38v4H5z" fill="#6fae46"/><path d="M5 34h38v4H5z" fill="#c8323c"/><path d="M6 38h36l-3 5H9z" fill="#f0cf8e"/>`],
    [/./, `<g fill="#d9822b"><circle cx="17" cy="24" r="7"/><circle cx="31" cy="24" r="7"/><circle cx="24" cy="18" r="7"/></g><path d="M5 29h38c-2 16-36 16-38 0z" fill="#fff"/>`]
  ];
  return name => `<svg viewBox="0 0 48 48" aria-hidden="true" stroke="#5a1519" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">${ICONS.find(([re]) => re.test(name))[1]}</svg>`;
})();
