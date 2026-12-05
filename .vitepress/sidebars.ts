import type { DefaultTheme } from "vitepress";

type Sidebar = DefaultTheme.SidebarItem[];

// Learn is read in order: the idea, the ideas that decide which pieces, the
// Steps (in the order the Capsule Canvas follows), and pages to come back to.
export const learn: Sidebar = [
  {
    text: "Start here",
    items: [
      { text: "Overview", link: "/learn/" },
      { text: "What a Capsule Is", link: "/learn/what-is-a-capsule" },
      { text: "Why Build One", link: "/learn/why" },
      { text: "The Everyday Capsule", link: "/learn/the-everyday-capsule" },
    ],
  },
  {
    text: "Strategy",
    items: [
      { text: "Start from Your Life", link: "/learn/your-life" },
      { text: "Colour and Palette", link: "/learn/palette" },
      { text: "Colours That Suit You", link: "/learn/your-colours" },
      { text: "Fit, Fabric, and Quality", link: "/learn/fit-and-fabric" },
      { text: "Versatility", link: "/learn/versatility" },
      { text: "How Many Pieces", link: "/learn/how-many-pieces" },
    ],
  },
  {
    text: "Method",
    items: [
      { text: "Building a Capsule", link: "/learn/building-a-capsule" },
      { text: "Outfits", link: "/learn/outfits" },
      { text: "Buying Well", link: "/learn/buying" },
      { text: "Maintenance", link: "/learn/maintenance" },
    ],
  },
  {
    text: "Reference",
    items: [
      { text: "Rules of Thumb", link: "/learn/rules-of-thumb" },
      { text: "Common Mistakes", link: "/learn/mistakes" },
      { text: "Other Capsules", link: "/learn/other-capsules" },
      { text: "Questions People Ask", link: "/learn/questions" },
      { text: "Glossary", link: "/learn/glossary" },
    ],
  },
];

export const research: Sidebar = [
  {
    text: "Research",
    items: [
      { text: "Research Library", link: "/research/" },
      { text: "Inspiration", link: "/research/inspiration" },
      { text: "Sources", link: "/research/sources" },
      { text: "Naming Shortlist", link: "/research/naming" },
    ],
  },
  {
    text: "Other Apps",
    items: [
      { text: "Wardrobe Apps Compared", link: "/research/apps/" },
      { text: "Screen Patterns", link: "/research/apps/patterns" },
      { text: "App Sheets", link: "/research/apps/catalogue" },
      { text: "Supporting Tools", link: "/research/apps/supporting-tools" },
      { text: "Hands-on Screen Study", link: "/research/apps/screen-study" },
      { text: "Wardrobe Software and Startups", link: "/research/wardrobe-software" },
      { text: "Indie Apps for Capsule Looks", link: "/research/indie-capsule-apps" },
    ],
  },
];

export const canvas: Sidebar = [
  {
    text: "Capsule Canvas",
    items: [
      { text: "Open the Capsule Canvas", link: "/canvas/" },
      { text: "Using the Canvas", link: "/canvas/using" },
    ],
  },
];

export const project: Sidebar = [
  { text: "Project", items: [{ text: "Running Your Own Copy", link: "/project/" }] },
];

export const sidebar: DefaultTheme.Sidebar = {
  "/learn/": learn,
  "/research/": research,
  "/canvas/": canvas,
  "/project/": project,
};
