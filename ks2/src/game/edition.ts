/** Which version of Kinetic Souls 2 is running. Modern is the default. */
const KEY = "kinetic-souls-2.edition.v1";

export function readClassicEdition(): boolean {
  try { return localStorage.getItem(KEY) === "classic"; } catch { return false; }
}

export function writeClassicEdition(classic: boolean): void {
  try { localStorage.setItem(KEY, classic ? "classic" : "modern"); } catch { /* storage blocked: keep for this visit */ }
}
