import type { ComponentType } from "react";

import type { Route, SiteConfig } from "../../lib/site-config";

import type { PageContent } from "../../lib/content";

import HomePage from "./HomePage";
import ContactPage from "./ContactPage";
import PrivacyPage from "./PrivacyPage";
import TermsPage from "./TermsPage";
import MethodologyPage from "./MethodologyPage";
import ProjectsPage from "./ProjectsPage";
import IsItSafePage from "./IsItSafePage";
import PcReleaseDatePage from "./PcReleaseDatePage";
import CanIRunItPage from "./CanIRunItPage";
import ChangelogPage from "./ChangelogPage";
import AboutPage from "./AboutPage";
import GpuDatabasePage from "./GpuDatabasePage";

// AUTO-COMPOSED by the per-route native authoring pass — entries are
// merged per route from each accepted patch; hand edits are overwritten.
// An unregistered route renders the deterministic composition.

export type NativeRouteProps = {
  route: Route;
  content: PageContent;
  config: SiteConfig;
};

export const nativeRoutes: Record<string, ComponentType<NativeRouteProps>> = {
  "/": HomePage,
  "/contact/": ContactPage,
  "/privacy/": PrivacyPage,
  "/terms/": TermsPage,
  "/changelog/": ChangelogPage,
  "/methodology/": MethodologyPage,
  "/projects/": ProjectsPage,
  "/is-it-safe/": IsItSafePage,
  "/pc-release-date/": PcReleaseDatePage,
  "/can-i-run-it/": CanIRunItPage,
  "/about/": AboutPage,
  "/gpu-database/": GpuDatabasePage,
};
