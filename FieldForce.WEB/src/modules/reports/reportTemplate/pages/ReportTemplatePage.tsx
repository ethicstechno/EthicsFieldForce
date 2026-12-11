import DashboardPage from "../../../dashboard/pages/DashboardPage";

/**
 * DB-driven dynamic report template page powered by the Dashboard Engine.
 * Loads layout, filters, and widgets (including EmbeddedReportWidget Type 17)
 * based on the menu item's formId.
 */
export default function ReportTemplatePage() {
  return <DashboardPage allowDefaultFallback={false} />;
}
