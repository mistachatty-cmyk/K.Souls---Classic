/** Lok Facet glyphs used by the status bar. Paths copied from Lok-EcoSystsem components/lok-facet-glyphs; change them there first. */
const PATHS = {
  antenna: "M4.82,13.69 3.28,8 4.82,2.31 3.38,1.91 1.72,8 3.38,14.09ZM7.33,8 8.78,4.91 7.42,4.27 5.67,8 7.42,11.73 8.78,11.09ZM9.8,8 10.9,9.91 13.1,9.91 14.2,8 13.1,6.09 10.9,6.09ZM16.58,11.73 18.33,8 16.58,4.27 15.22,4.91 16.67,8 15.22,11.09ZM22.28,8 20.62,1.91 19.18,2.31 20.72,8 19.18,13.69 20.62,14.09ZM12.9,22.5 12.9,11 11.1,11 11.1,22.5Z",
  battery: "M9,3.7 15,3.7 15,1.5 9,1.5ZM8.6,10.9 15.4,10.9 15.4,7.9 8.6,7.9ZM8.6,14.9 15.4,14.9 15.4,11.9 8.6,11.9ZM19,4.6 5,4.6 5,22.6 19,22.6ZM16.9,6.7 16.9,20.5 7.1,20.5 7.1,6.7ZM15.4,18.9 15.4,15.9 8.6,15.9 8.6,18.9Z",
  shock: "M20.8,2.32 18.4,2.32 17.2,4.4 18.4,6.48 20.8,6.48 22,4.4ZM5.5,13.2 10.8,13.2 8.8,22.5 18.5,10.2 13.2,10.2 14.5,1.5Z",
  cross: "M18.43,3.59 12,10.02 5.57,3.59 3.59,5.57 10.02,12 3.59,18.43 5.57,20.41 12,13.98 18.43,20.41 20.41,18.43 13.98,12 20.41,5.57Z",
};

export function LokGlyph({ name, size = 14 }: { name: keyof typeof PATHS; size?: number }) {
  return <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" fillRule="evenodd" aria-hidden style={{ flex: "none" }}><path d={PATHS[name]} /></svg>;
}
