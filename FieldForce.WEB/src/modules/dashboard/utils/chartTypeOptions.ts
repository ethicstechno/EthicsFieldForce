// Dashboard ane AI chatbot banne vapre: user je chart type pasand kari shake te.
export interface ChartTypeOption {
  type: string;
  icon: string;
  label: string;
}

// Chart type options with icons
export const CHART_TYPE_OPTIONS: ChartTypeOption[] = [
  { type: "bar", icon: "▮▮", label: "Vertical Bar" },
  { type: "horizontalbar", icon: "▬", label: "Horizontal Bar" },
  { type: "stackedbar", icon: "𝄀𝄀", label: "Stacked Bar" },
  { type: "horizontalstackedbar", icon: "☵", label: "Horizontal Stacked Bar" },
  { type: "stackedbargroups", icon: "⫴", label: "Stacked Bar (Groups)" },
  { type: "floatingbar", icon: "⸗", label: "Floating Bar" },
  { type: "line", icon: "〰️", label: "Line" },
  { type: "progressiveline", icon: "📈", label: "Progressive Line" },
  { type: "area", icon: "📊", label: "Area" },
  { type: "funnel", icon: "🔻", label: "Funnel" },
  { type: "doughnut", icon: "◎", label: "Donut" },
  { type: "halfdoughnut", icon: "◐", label: "Half Donut" },
  { type: "gauge", icon: "⏱️", label: "Gauge" },
  { type: "pie", icon: "◔", label: "Pie" },
  { type: "polararea", icon: "❄️", label: "Polar" },
  { type: "bubble", icon: "🫧", label: "Bubble" },
];
