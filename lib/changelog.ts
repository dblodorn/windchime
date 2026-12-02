// What changed, for /changelog. Newest first: add each shipped feature, fix or enhancement at the top,
// one short line about what a player sees, hears or can do. Same-day entries stay in the order written.
import type { Ink } from "./colors.ts";

// each type's badge fill: Sanzo Wada combination 225 (https://sanzo-wada.dmbk.io/combination/225), every color
// at least 5.3:1 against the badge's white text
export const TYPES = {
  FEATURE: { name: "DUSKY GREEN", slug: "dusky-green", hex: "#00592e" },
  ENHANCEMENT: { name: "DARK SLATE PURPLE", slug: "dark-slate-purple", hex: "#53225c" },
  FIX: { name: "CARMINE", slug: "carmine", hex: "#d60036" },
} satisfies Record<string, Ink>;

export type ChangeType = keyof typeof TYPES;
export interface Change { date: string; type: ChangeType; text: string }

export const CHANGELOG: Change[] = [
  { date: "2026-12-01", type: "FEATURE", text: "SAVE asks whether to add your approximate location to the composition: say yes and the list shows roughly where it was saved from (NEAR OAKLAND, CA, US); say no and it stays anonymous. SHARE never adds one." },
  { date: "2026-11-26", type: "FEATURE", text: "SOLO: rest on a chime's SOUND button (or Tab to it, or hold it on a phone) for SOLO, which mutes every other chime and fades it; SOLO OFF brings back what was sounding before." },
  { date: "2026-11-26", type: "FEATURE", text: "SOUND ON, upper left, turns on every chime at once while the page is silent: on arrival, on a composition's address, or after the browser pauses audio." },
  { date: "2026-11-25", type: "FIX", text: "A composition's address shows its card, with its title, in link previews." },
  { date: "2026-11-24", type: "FEATURE", text: "Every saved composition has its own address (chime.dmbk.io/c/…), and SHARE saves the composition and copies that address. COMPOSITIONS → YOURS lists the ones you saved or shared from this browser." },
  { date: "2026-11-24", type: "FEATURE", text: "ROLAND JUNO-60: a patch saved with its arpeggiator on arpeggiates the tubes still ringing, as set in the Juno-60 editor." },
  { date: "2026-11-24", type: "FEATURE", text: "Roland Juno-60 as a sound, with a PATCH picker of the patches shared from the Juno-60 editor (juno60.dmbk.io), Roland's factory patches included." },
  { date: "2026-11-24", type: "ENHANCEMENT", text: "MENU → COLOPHON says what Chime is for and credits the work it draws on: the TimGM6mb soundfont, Tone.js, Design By Numbers and Sanzo Wada's colors." },
  { date: "2026-11-23", type: "ENHANCEMENT", text: "Chime is built from the sound design system, shared with the VZ-10M and DX7 editors: each note pad is named by its note and pitch (C5 523)." },
  { date: "2026-11-23", type: "ENHANCEMENT", text: "MENU → COLOPHON links the sound design system (soundsystem.dmbk.io)." },
  { date: "2026-11-22", type: "ENHANCEMENT", text: "MENU has a COLOPHON tab: the typeface (Knif Mono by A is for fonts) and the VZ-10M and DX7 editors." },
  { date: "2026-11-21", type: "FEATURE", text: "Yamaha DX7 as a sound, with a PATCH picker of the voices shared from the DX7 editor (dx7.dmbk.io)." },
  { date: "2026-11-21", type: "ENHANCEMENT", text: "The CASIO VZ-10M's INIT patch is as loud as the built-in voices." },
  { date: "2026-11-20", type: "FEATURE", text: "Casio VZ-10M as a sound, with a PATCH picker of the voices shared from the VZ-10M editor." },
  { date: "2026-11-20", type: "ENHANCEMENT", text: "SOUNDFONT is now SOUND, with the built-in and external synths listed first." },
  { date: "2026-11-20", type: "ENHANCEMENT", text: "Share links carry a unit's VZ-10M patch; links made before this no longer open." },
  { date: "2026-11-10", type: "FEATURE", text: "Changelog page, linked from the MENU panel." },
  { date: "2026-11-10", type: "ENHANCEMENT", text: "Units on other channels fade to a pale tint; the focused channel comes to the front." },
  { date: "2026-11-10", type: "ENHANCEMENT", text: "On phones the channel strip stands upright, level with the buttons." },
  { date: "2026-11-10", type: "FEATURE", text: "Active-channels strip: tap a channel to focus its units." },
  { date: "2026-11-09", type: "FEATURE", text: "Each chime draws in its MIDI channel's color." },
  { date: "2026-11-09", type: "ENHANCEMENT", text: "ROOT is now a note plus an OCTAVE from -1 to 8." },
  { date: "2026-11-09", type: "ENHANCEMENT", text: "Chimes are at most 300 px wide on phones." },
  { date: "2026-11-09", type: "FEATURE", text: "Furin bell, a second instrument." },
  { date: "2026-11-08", type: "ENHANCEMENT", text: "The notes drawer names the voice and scale." },
  { date: "2026-11-08", type: "FEATURE", text: "Search in SCALE and SOUNDFONT." },
  { date: "2026-11-08", type: "FEATURE", text: "AUDIO: pick an output device and send each chime to its own outputs." },
  { date: "2026-11-06", type: "ENHANCEMENT", text: "Saved compositions show when they were saved." },
  { date: "2026-11-06", type: "ENHANCEMENT", text: "MENU moves to the top right; opened compositions play right away." },
  { date: "2026-11-06", type: "FEATURE", text: "RESET starts over with one chime." },
  { date: "2026-11-06", type: "ENHANCEMENT", text: "dmbk favicon." },
  { date: "2026-11-06", type: "ENHANCEMENT", text: "Share card says chime, with a sharper head." },
  { date: "2026-11-05", type: "FEATURE", text: "Share card for links." },
  { date: "2026-11-05", type: "FEATURE", text: "Save compositions anonymously and open anyone's from MENU." },
  { date: "2026-11-05", type: "ENHANCEMENT", text: "The soundfont loads in pieces, only what's played." },
  { date: "2026-11-05", type: "FEATURE", text: "SHARE copies a link to the whole composition." },
  { date: "2026-11-05", type: "FEATURE", text: "MIDI MODE: POLY or MONO per chime." },
  { date: "2026-11-05", type: "FEATURE", text: "TUBES: 2 to 8 tubes per chime." },
  { date: "2026-11-04", type: "ENHANCEMENT", text: "Knif Mono typeface." },
  { date: "2026-11-03", type: "FEATURE", text: "COPY: up to 16 chimes, each with its own settings and MIDI channel." },
  { date: "2026-11-03", type: "FEATURE", text: "Drag the chime; tap note pads to strike tubes." },
  { date: "2026-11-03", type: "ENHANCEMENT", text: "Round buttons on the drawing; settings in a popover." },
  { date: "2026-11-02", type: "FEATURE", text: "Korean scales." },
  { date: "2026-11-01", type: "ENHANCEMENT", text: "MIDI OUT moves into a dialog behind a MIDI button." },
  { date: "2026-11-01", type: "ENHANCEMENT", text: "The chime is redrawn as a Design By Numbers wireframe." },
  { date: "2026-10-31", type: "ENHANCEMENT", text: "New 1-bit controls." },
  { date: "2026-10-31", type: "FIX", text: "MIDI out works in every browser; adds reconnect and TEST NOTE." },
  { date: "2026-10-31", type: "FEATURE", text: "Live MIDI out with port and channel." },
  { date: "2026-10-31", type: "FEATURE", text: "First release: a six-tube wind chime in the browser." },
];
