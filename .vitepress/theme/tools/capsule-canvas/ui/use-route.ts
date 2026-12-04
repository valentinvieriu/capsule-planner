/* eslint-disable no-ternary, one-var, sort-vars, max-statements -- Small pure helpers. */
// The section and the open item live in the URL hash: #wardrobe, #capsules,
// #capsules/<id>, #outfits, #outfits/<id>, #outfits/new?capsule=<id>.
import { onBeforeUnmount, ref, type Ref } from "vue";

export type Route =
  | { readonly section: "wardrobe" }
  | { readonly section: "capsules"; readonly id?: string }
  | { readonly section: "outfits"; readonly id?: string; readonly capsuleId?: string };

const decode = (text: string): string => {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
};

export const parseRoute = (hash: string): Route => {
  const [path = "", query = ""] = hash.replace(/^#\/?/u, "").split("?"),
    [section = "", rest = ""] = path.split("/"),
    id = rest === "" ? undefined : decode(rest);
  if (section === "capsules") {
    return id === undefined ? { section } : { section, id };
  }
  if (section === "outfits") {
    const capsule = new URLSearchParams(query).get("capsule") ?? undefined,
      route: { section: "outfits"; id?: string; capsuleId?: string } = { section };
    if (id !== undefined) {
      route.id = id;
    }
    if (capsule !== undefined && capsule !== "") {
      route.capsuleId = capsule;
    }
    return route;
  }
  return { section: "wardrobe" };
};

export const routeHash = (route: Route): string => {
  if (route.section === "wardrobe") {
    return "#wardrobe";
  }
  const base =
    route.id === undefined
      ? `#${route.section}`
      : `#${route.section}/${encodeURIComponent(route.id)}`;
  return route.section === "outfits" && route.capsuleId !== undefined
    ? `${base}?capsule=${encodeURIComponent(route.capsuleId)}`
    : base;
};

export interface UseRoute {
  readonly route: Ref<Route>;
  readonly go: (route: Route) => void;
}

export const useRoute = (): UseRoute => {
  const route = ref<Route>(parseRoute(location.hash)),
    read = (): void => {
      route.value = parseRoute(location.hash);
    };
  window.addEventListener("hashchange", read);
  onBeforeUnmount(() => {
    window.removeEventListener("hashchange", read);
  });
  return {
    route,
    go(next: Route): void {
      const hash = routeHash(next);
      if (location.hash === hash) {
        route.value = next;
      } else {
        location.hash = hash;
      }
    },
  };
};
