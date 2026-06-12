import type { ReactNode } from "react";
import type { Route } from "next";

export type NavItem = {
  id: string;
  label: string;
  href: Route | string;
  description?: string;
  icon?: ReactNode;
  children?: NavItem[];
};

export type NavGroup = {
  id: string;
  label: string;
  items: NavItem[];
};
