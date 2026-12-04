import type { DefaultTheme } from "vitepress";

type Sidebar = DefaultTheme.SidebarItem[];

export const learn: Sidebar = [
  {
    text: "Learn",
    items: [
      { text: "Strategy", link: "/learn/strategy" },
      { text: "Building a Capsule", link: "/learn/building-a-capsule" },
      { text: "Outfits", link: "/learn/outfits" },
      { text: "Maintenance", link: "/learn/maintenance" },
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
