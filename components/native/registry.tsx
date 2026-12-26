import type { ComponentType } from "react";

import type { Route, SiteConfig, SiteLocale } from "../../lib/site-config";

import type { PageContent } from "../../lib/content";

import HomePage from "./HomePage.tsx";
import ContactPage from "./ContactPage.tsx";
import PrivacyPage from "./PrivacyPage.tsx";
import TermsPage from "./TermsPage.tsx";
import MethodologyPage from "./MethodologyPage.tsx";
import ProjectsPage from "./ProjectsPage.tsx";
import IsItSafePage from "./IsItSafePage.tsx";
import IsPortingLegalityPage from "./IsPortingLegalityPage.tsx";
import PcRequirementsPage from "./PcRequirementsPage.tsx";
import IsRunningAPortLegalPage from "./IsRunningAPortLegalPage.tsx";
import PatchNotesPage from "./PatchNotesPage.tsx";
import GameAwardsPage from "./GameAwardsPage.tsx";
import PcReleaseDatePage from "./PcReleaseDatePage.tsx";
import GtaSteamPage from "./GtaSteamPage.tsx";
import CanIRunItPage from "./CanIRunItPage.tsx";
import PerformancePage from "./PerformancePage.tsx";
import ChangelogPage from "./ChangelogPage.tsx";
import AboutPage from "./AboutPage.tsx";
import ComparePage from "./ComparePage.tsx";
import GpuDatabasePage from "./GpuDatabasePage.tsx";
import GpuDetailPage from "./GpuDetailPage.tsx";
import ProjectDetailPage from "./ProjectDetailPage.tsx";

// AUTO-COMPOSED by the per-route native authoring pass — entries are
// merged per route from each accepted patch; hand edits are overwritten.
// An unregistered route renders the deterministic composition.

export type NativeRouteProps = {
  route: Route;
  content: PageContent;
  config: SiteConfig;
  /** Locale page props carry the resolved locale; the native routes are
   * en-authored and only receive it when the page is a locale twin. */
  locale?: SiteLocale;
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
  "/gta-6-pc-requirements/": PcRequirementsPage,
  "/is-running-a-gta-6-port-illegal/": IsRunningAPortLegalPage,
  "/is-porting-gta-6-to-pc-illegal/": IsPortingLegalityPage,
  "/gta-6-patch-notes/": PatchNotesPage,
  "/gta-vi-game-awards/": GameAwardsPage,
  "/gta-6-pc-steam/": GtaSteamPage,
  "/pc-release-date/": PcReleaseDatePage,
  "/can-i-run-it/": CanIRunItPage,
  "/performance/": PerformancePage,
  "/about/": AboutPage,
  "/compare/": ComparePage,
  "/gpu-database/": GpuDatabasePage,
  "/gpu-database/rx-7900-xtx/": GpuDetailPage,
  "/gpu-database/rtx-4070/": GpuDetailPage,
  "/gpu-database/rtx-5090/": GpuDetailPage,
  "/projects/cgbj/": ProjectDetailPage,
  "/projects/avatarmanz-victory-7900xtx/": ProjectDetailPage,
  "/projects/victory-fork/": ProjectDetailPage,
  "/projects/belobug-amd-fork/": ProjectDetailPage,
  "/projects/belobug-build/": ProjectDetailPage,
  "/projects/xcl/": ProjectDetailPage,
  "/projects/zettrox/": ProjectDetailPage,
  "/projects/leonida-original/": ProjectDetailPage,
};
