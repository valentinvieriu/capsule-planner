/* eslint-disable id-length -- `d` is the SVG attribute each path fills. */
// The app's icons, as 24 × 24 stroked paths in the text colour
// (canvas-icon.vue draws them). `fill` marks the shape a pressed pin fills.
export interface IconPath {
  readonly d: string;
  readonly fill?: boolean;
}

const PATHS = {
  pin: [
    { d: "M12 17v5" },
    {
      d: "M9 3h6l-1 1.5v5.2c0 .5.3 1 .7 1.3l2.6 2c.4.3.7.8.7 1.3V16H6v-1.7c0-.5.3-1 .7-1.3l2.6-2c.4-.3.7-.8.7-1.3V4.5Z",
      fill: true,
    },
  ],
  close: [{ d: "M18 6 6 18M6 6l12 12" }],
  // Three dots: zero-length strokes with round caps.
  more: [{ d: "M5 12h.01M12 12h.01M19 12h.01" }],
  edit: [{ d: "M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" }],
  copy: [
    { d: "M10 8h9a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" },
    { d: "M15 8V4a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h4" },
  ],
  markdown: [
    { d: "M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z" },
    { d: "M6 15V9l3 3 3-3v6M17 9v6m-2-2 2 2 2-2" },
  ],
  save: [{ d: "M12 4v11m-5-5 5 5 5-5M5 20h14" }],
  open: [{ d: "M12 15V4M7 9l5-5 5 5M5 20h14" }],
  example: [
    { d: "M3 5h6a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H3Z" },
    { d: "M21 5h-6a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h7Z" },
  ],
  // Over the plan line, or under it.
  include: [{ d: "M12 15V5m-4 4 4-4 4 4M4 20h16" }],
  exclude: [{ d: "M4 4h16M12 9v10m-4-4 4 4 4-4" }],
  remove: [{ d: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6" }],
  undo: [{ d: "M9 14 4 9l5-5" }, { d: "M4 9h10.5a5.5 5.5 0 0 1 0 11H11" }],
  redo: [{ d: "m15 14 5-5-5-5" }, { d: "M20 9H9.5a5.5 5.5 0 0 0 0 11H13" }],
  // Out to the corners, and back in.
  expand: [{ d: "M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" }],
  collapse: [{ d: "M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7" }],
  add: [{ d: "M12 5v14M5 12h14" }],
  // An item or the outcome has content under its sentence.
  content: [{ d: "M5 7h14M5 12h14M5 17h9" }],
  saved: [{ d: "M20 6 9 17l-5-5" }],
  // A panel with a rail on its right: the guide.
  guide: [
    { d: "M4 4h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z" },
    { d: "M15 4v16" },
  ],
  // A chip: the model settings.
  model: [
    { d: "M7 7h10v10H7Z" },
    { d: "M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4" },
  ],
  refresh: [
    { d: "M20 11a8 8 0 0 0-14.6-4.5L4 8M4 4v4h4" },
    { d: "M4 13a8 8 0 0 0 14.6 4.5L20 16M20 20v-4h-4" },
  ],
  connected: [{ d: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" }, { d: "m8 12 3 3 5-6" }],
  problem: [{ d: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" }, { d: "M12 7v6M12 16.5h.01" }],
  search: [{ d: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM20 20l-4-4" }],
  play: [{ d: "M7 5v14l11-7Z" }],
  stop: [{ d: "M7 7h10v10H7Z" }],
  // A server on your computer, and a hosted one.
  local: [{ d: "M4 5h16v14H4Z" }, { d: "M8 21h8M7.5 9h.01M7.5 15h.01M4 12h16" }],
  cloud: [{ d: "M7 18a4.5 4.5 0 0 1-.5-9 6 6 0 0 1 11.5 1.5A4 4 0 0 1 17.5 18Z" }],
  // A microphone: dictation into the field, with the browser's own speech recognition.
  mic: [
    { d: "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3Z" },
    { d: "M19 11v1a7 7 0 0 1-14 0v-1M12 19v3" },
  ],
  // A spark: every button that asks the AI has it, and only those.
  spark: [
    { d: "M11 3.5 12.8 8.7 18 10.5l-5.2 1.8L11 17.5l-1.8-5.2L4 10.5l5.2-1.8Z" },
    { d: "M18.5 15.5v4M16.5 17.5h4" },
  ],
  // A menu that opens under its button, and a step to the next thing.
  chevron: [{ d: "m6 9 6 6 6-6" }],
  next: [{ d: "M5 12h14M13 6l6 6-6 6" }],
  // A bulb: the tool's questions to think with, in the guide.
  think: [
    {
      d: "M15 14c.2-1 .7-1.7 1.5-2.5A5.9 5.9 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5",
    },
    { d: "M9 18h6M10 22h4" },
  ],
  // The reasoning of an item: its notes.
  reason: [{ d: "M4 5h16v11H9l-5 4Z" }],
} satisfies Record<string, readonly IconPath[]>;

export type IconName = keyof typeof PATHS;

export const ICONS: Readonly<Record<IconName, readonly IconPath[]>> = PATHS;
