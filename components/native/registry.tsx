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
import ChangelogPage from "./ChangelogPage";
import AboutPage from "./AboutPage";
import ProjectDetailPage from "./ProjectDetailPage";
import GpuDatabasePage from "./GpuDatabasePage";
import GpuDetailPage from "./GpuDetailPage";
import ComparePage from "./ComparePage";

// AUTO-COMPOSED by the per-route native authoring pass — entries are
// merged per route from each accepted patch; hand edits are overwritten.
// An unregistered route renders the deterministic composition.

export type NativeRouteProps = {
  route: Route;
  content: PageContent;
  config: SiteConfig;
  /** Present when this page is a locale projection (e.g. /es/…); components
   * pick their UI strings by locale.code and default to English. */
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
  "/about/": AboutPage,
  // V2.0 tracker detail pages (paths generated from data/*.json by
  // scripts/generate-detail-pages.mjs — keep in sync with its output).
  "/projects/cgbj/": ProjectDetailPage,
  "/projects/avatarmanz-victory-7900xtx/": ProjectDetailPage,
  "/projects/victory-fork/": ProjectDetailPage,
  "/projects/belobug-amd-fork/": ProjectDetailPage,
  "/projects/belobug-build/": ProjectDetailPage,
  "/projects/xcl/": ProjectDetailPage,
  "/projects/zettrox/": ProjectDetailPage,
  "/projects/leonida-original/": ProjectDetailPage,
  "/gpu-database/": GpuDatabasePage,
  "/gpu-database/rx-7900-xtx/": GpuDetailPage,
  "/gpu-database/rtx-4070/": GpuDetailPage,
  "/gpu-database/rtx-5090/": GpuDetailPage,
  "/compare/": ComparePage,
  // Spanish locale (/es/…): same components, Spanish content JSONs, UI
  // strings picked by locale prop. Detail pages stay English in V1.
  "/es/": HomePage,
  "/es/projects/": ProjectsPage,
  "/es/gpu-database/": GpuDatabasePage,
  "/es/methodology/": MethodologyPage,
  "/es/is-it-safe/": IsItSafePage,
  "/es/can-i-run-it/": CanIRunItPage,
  "/es/pc-release-date/": PcReleaseDatePage,
  "/es/changelog/": ChangelogPage,
  "/es/about/": AboutPage,
  "/es/contact/": ContactPage,
  "/es/privacy/": PrivacyPage,
  "/es/terms/": TermsPage,
  // Russian locale (/ru/…): same components, Russian content JSONs.
  "/ru/": HomePage,
  "/ru/projects/": ProjectsPage,
  "/ru/gpu-database/": GpuDatabasePage,
  "/ru/methodology/": MethodologyPage,
  "/ru/is-it-safe/": IsItSafePage,
  "/ru/can-i-run-it/": CanIRunItPage,
  "/ru/pc-release-date/": PcReleaseDatePage,
  "/ru/changelog/": ChangelogPage,
  "/ru/about/": AboutPage,
  "/ru/contact/": ContactPage,
  "/ru/privacy/": PrivacyPage,
  "/ru/terms/": TermsPage,
  // Chinese locale (/zh/…): same components, Chinese content JSONs.
  "/zh/": HomePage,
  "/zh/projects/": ProjectsPage,
  "/zh/gpu-database/": GpuDatabasePage,
  "/zh/methodology/": MethodologyPage,
  "/zh/is-it-safe/": IsItSafePage,
  "/zh/can-i-run-it/": CanIRunItPage,
  "/zh/pc-release-date/": PcReleaseDatePage,
  "/zh/changelog/": ChangelogPage,
  "/zh/about/": AboutPage,
  "/zh/contact/": ContactPage,
  "/zh/privacy/": PrivacyPage,
  "/zh/terms/": TermsPage,
  // German locale (/de/…): same components, German content JSONs.
  "/de/": HomePage,
  "/de/projects/": ProjectsPage,
  "/de/gpu-database/": GpuDatabasePage,
  "/de/methodology/": MethodologyPage,
  "/de/is-it-safe/": IsItSafePage,
  "/de/can-i-run-it/": CanIRunItPage,
  "/de/pc-release-date/": PcReleaseDatePage,
  "/de/changelog/": ChangelogPage,
  "/de/about/": AboutPage,
  "/de/contact/": ContactPage,
  "/de/privacy/": PrivacyPage,
  "/de/terms/": TermsPage,
};
