import {
  Contact,
  Folder,
  Globe,
  House,
  IdCard,
  Image,
  KeyRound,
  Layers,
  Newspaper,
  Redo2,
  Settings,
  Tag,
  Users,
  type LucideIcon,
} from "lucide-react";

type NavItem = { title: string; path: string; icon: LucideIcon; ownerOnly?: boolean };
export type NavSection = { title: string; icon: LucideIcon; items: NavItem[] };

// Add new pages here. Each section is one destination in the rail (the bottom bar on
// phones), so keep it to five; its items become the slide-out panel and the page tabs.
const NAV_SECTIONS: NavSection[] = [
  { title: "Home", icon: House, items: [{ title: "Dashboard", path: "dashboard", icon: House }] },
  {
    title: "Content",
    icon: Newspaper,
    items: [
      { title: "Posts", path: "posts", icon: Newspaper },
      { title: "Services", path: "services", icon: Layers },
      { title: "Categories", path: "categories", icon: Folder },
      { title: "Tags", path: "tags", icon: Tag },
    ],
  },
  { title: "Media", icon: Image, items: [{ title: "Media", path: "media", icon: Image }] },
  {
    title: "People",
    icon: Users,
    items: [
      { title: "Authors", path: "authors", icon: Contact },
      { title: "Team", path: "team", icon: IdCard },
      { title: "Members", path: "members", icon: Users },
    ],
  },
  {
    title: "Site",
    icon: Globe,
    items: [
      { title: "Settings", path: "settings", icon: Settings },
      { title: "Redirects", path: "redirects", icon: Redo2 },
      { title: "API Access", path: "api-access", icon: KeyRound, ownerOnly: true },
    ],
  },
];

export function navFor(role: "owner" | "editor", pathname: string) {
  const page = pathname.split("/")[3];
  const sections = NAV_SECTIONS.map((section) => ({
    ...section,
    items: section.items.filter((item) => !item.ownerOnly || role === "owner"),
  }));
  const section = sections.find(({ items }) => items.some((item) => item.path === page));
  return { sections, section, item: section?.items.find((item) => item.path === page) };
}
