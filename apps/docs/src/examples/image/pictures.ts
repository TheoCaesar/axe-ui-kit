/** Small drawings instead of photos, so the examples need no files. */
const draw = (sky: string, sun: string, hill: string) =>
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="320" height="200"><rect width="320" height="200" fill="${sky}"/><circle cx="230" cy="70" r="28" fill="${sun}"/><path d="M0 160 90 90l70 60 60-40 100 60v30H0z" fill="${hill}"/></svg>`,
  );

export const hills = draw("#bae6fd", "#fde047", "#4d7c0f");
export const hillsAtNight = draw("#1e1b4b", "#e2e8f0", "#1e3a2f");
