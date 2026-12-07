import type { ComponentType } from "react";

import type { Route, SiteConfig, SiteLocale } from "../../lib/site-config";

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
import PerformancePage from "./PerformancePage";
import ChangelogPage from "./ChangelogPage";
import AboutPage from "./AboutPage";
import ComparePage from "./ComparePage";
import GpuDatabasePage from "./GpuDatabasePage";
import GpuDetailPage from "./GpuDetailPage";
import ProjectDetailPage from "./ProjectDetailPage";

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
