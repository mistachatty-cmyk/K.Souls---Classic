/** Modern (this app) is the default. Classic is the frozen original at classic.html. */
const KEY = "kinetic-souls-2.edition.v1";

export function prefersClassic(): boolean {
  try { return localStorage.getItem(KEY) === "classic"; } catch { return false; }
}

export function openClassic(): void {
  try { localStorage.setItem(KEY, "classic"); } catch { /* storage blocked: this visit only */ }
  location.href = "./classic.html";
}
