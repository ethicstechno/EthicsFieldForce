import { Chart as ChartJS, registerables } from "chart.js";
import { Line, Bar, Doughnut, Pie, PolarArea, Radar, Bubble, Scatter } from "react-chartjs-2";
import FunnelChart from "./FunnelChart";
import GaugeChart from "./GaugeChart";
import { useTheme } from "../../../contexts/ThemeContext";

interface OutsideLabelItem {
  index: number;
  sliceColor: string;
  angle: number;
  lineStartX: number;
  lineStartY: number;
  kneeX: number;
  targetY: number;
  y: number;
  isRightSide: boolean;
  text: string;
  shortText: string;
}

const pieSliceLabelsPlugin = {
  id: "pieSliceLabelsPlugin",
  afterDatasetsDraw(chart: any) {
    const type = chart.config.type?.toLowerCase();
    if (type !== "pie" && type !== "doughnut") return;
    if (chart.options?.plugins?.sliceLabels?.display === false) return;

    const { ctx } = chart;
    const dataset = chart.data.datasets?.[0];
    if (!dataset || !dataset.data || dataset.data.length === 0) return;

    // Segmented tick lines chart (Donut and Half Donut with many 1-unit ticks): skip drawing text on tiny ticks
    if (dataset.originalData && dataset.data.length > dataset.originalData.length) return;

    const meta = chart.getDatasetMeta(0);
    if (!meta || !meta.data || meta.data.length === 0) return;

    const total = dataset.data.reduce((sum: number, val: any) => sum + (Number(val) || 0), 0);
    if (total <= 0) return;

    const format = chart.options?.plugins?.sliceLabels?.format || "both";
    const showLabels = chart.options?.plugins?.sliceLabels?.showLabels === true;
    const showValues = chart.options?.plugins?.sliceLabels?.showValues !== false;
    const allowLeaderLine = chart.options?.plugins?.sliceLabels?.leaderLine !== false;
    const forceOutside = chart.options?.plugins?.sliceLabels?.position === "outside";
    const isInsideForced = chart.options?.plugins?.sliceLabels?.position === "inside";

    if (!showValues && !showLabels) return;

    // Legend bounds detection
    const legend = chart.legend;
    const isLegendDisplay = chart.options?.plugins?.legend?.display !== false && legend && legend.width > 0;
    const legendPos = chart.options?.plugins?.legend?.position || "right";

    const canvasWidth = chart.width;
    const canvasHeight = chart.height;

    // Safe boundaries to prevent clipping or colliding with legend
    let minX = 8;
    let maxX = canvasWidth - 8;
    let minY = 8;
    let maxY = canvasHeight - 8;

    if (isLegendDisplay) {
      if (legendPos === "right" && legend.left) {
        maxX = Math.min(maxX, legend.left - 6);
      } else if (legendPos === "left" && legend.right) {
        minX = Math.max(minX, legend.right + 6);
      } else if (legendPos === "top" && legend.bottom) {
        minY = Math.max(minY, legend.bottom + 6);
      } else if (legendPos === "bottom" && legend.top) {
        maxY = Math.min(maxY, legend.top - 6);
      }
    }

    const outsideItems: OutsideLabelItem[] = [];

    ctx.save();

    // 1. First pass: classify inside vs outside labels and render inside labels
    meta.data.forEach((element: any, index: number) => {
      if (!chart.getDataVisibility(index)) return;

      const rawVal = Number(dataset.data[index]) || 0;
      if (rawVal <= 0) return;
      const pct = (rawVal / total) * 100;

      // Skip slices under 1%
      if (pct < 1) return;

      const { startAngle, endAngle, innerRadius, outerRadius, x: centerX, y: centerY } = element;
      const angle = (startAngle + endAngle) / 2;
      const isRightSide = Math.cos(angle) >= 0;

      const labelName = chart.data?.labels?.[index] ? String(chart.data.labels[index]) : "";

      let valText = "";
      if (showValues) {
        if (format === "percentage") {
          valText = `${Math.round(pct)}%`;
        } else if (format === "value") {
          valText = `${rawVal}`;
        } else {
          valText = `${rawVal} (${Math.round(pct)}%)`;
        }
      }

      const fullText = (showLabels && showValues)
        ? `${labelName}: ${valText}`
        : (showLabels ? labelName : valText);

      const shortText = showValues
        ? (format === "percentage" ? `${Math.round(pct)}%` : valText)
        : labelName;

      // When leader lines are allowed, draw all labels outside with a pointer line to prevent center text collisions
      const shouldDrawOutside = (allowLeaderLine && !isInsideForced) || forceOutside;

      if (shouldDrawOutside) {
        const sliceColor = element.options?.backgroundColor ||
          (Array.isArray(dataset.backgroundColor) ? dataset.backgroundColor[index] : "#6B7280");

        const lineStartX = centerX + Math.cos(angle) * (outerRadius * 0.95);
        const lineStartY = centerY + Math.sin(angle) * (outerRadius * 0.95);

        const kneeX = centerX + Math.cos(angle) * (outerRadius + 14);
        const targetY = centerY + Math.sin(angle) * (outerRadius + 14);

        outsideItems.push({
          index,
          sliceColor,
          angle,
          lineStartX,
          lineStartY,
          kneeX,
          targetY,
          y: targetY,
          isRightSide,
          text: fullText,
          shortText,
        });
      } else {
        // Draw directly inside the slice
        const ringThickness = outerRadius - innerRadius;
        const radius = innerRadius + ringThickness * (innerRadius > 0 ? 0.5 : 0.58);
        const x = centerX + Math.cos(angle) * radius;
        const y = centerY + Math.sin(angle) * radius;

        ctx.font = "bold 11px system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
        ctx.shadowBlur = 4;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 1;
        ctx.fillStyle = "#FFFFFF";

        if (showLabels && showValues && ringThickness >= 34) {
          ctx.fillText(labelName, x, y - 6);
          ctx.font = "10px system-ui, -apple-system, sans-serif";
          ctx.fillText(format === "percentage" ? `${Math.round(pct)}%` : (format === "value" ? `${rawVal}` : `${Math.round(pct)}%`), x, y + 7);
        } else {
          ctx.fillText(shortText, x, y);
        }
      }
    });

    // 2. Second pass: Anti-collision & outside rendering
    if (outsideItems.length > 0) {
      const leftItems = outsideItems.filter((it) => !it.isRightSide).sort((a, b) => a.targetY - b.targetY);
      const rightItems = outsideItems.filter((it) => it.isRightSide).sort((a, b) => a.targetY - b.targetY);

      const adjustYSpacing = (items: OutsideLabelItem[]) => {
        if (items.length === 0) return;
        const minGap = 18;

        // Forward pass: space out downward
        for (let i = 0; i < items.length; i++) {
          if (i === 0) {
            items[i].y = Math.max(minY + 9, items[i].targetY);
          } else {
            items[i].y = Math.max(items[i - 1].y + minGap, items[i].targetY);
          }
        }

        // Backward pass: push back up if bottom exceeded
        const last = items.length - 1;
        if (items[last].y > maxY - 9) {
          items[last].y = maxY - 9;
          for (let i = last - 1; i >= 0; i--) {
            if (items[i].y > items[i + 1].y - minGap) {
              items[i].y = items[i + 1].y - minGap;
            }
          }
        }

        // Final clamp
        for (let i = 0; i < items.length; i++) {
          items[i].y = Math.max(minY + 9, Math.min(maxY - 9, items[i].y));
        }
      };

      adjustYSpacing(leftItems);
      adjustYSpacing(rightItems);

      ctx.font = "bold 11px system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
      ctx.textBaseline = "middle";
      ctx.shadowColor = "transparent";
      ctx.shadowBlur = 0;

      const drawOutsideItem = (item: OutsideLabelItem) => {
        let labelToDraw = item.text;
        let textWidth = ctx.measureText(labelToDraw).width;

        if (item.isRightSide) {
          // Available space to the right before legend or canvas edge
          const maxAvailWidth = maxX - item.kneeX - 16;
          // If legend is showing on the right or space is tight, use short text so it doesn't collide
          if (textWidth > maxAvailWidth || (isLegendDisplay && legendPos === "right")) {
            labelToDraw = item.shortText;
            textWidth = ctx.measureText(labelToDraw).width;
          }

          // If still tight, truncate
          if (textWidth > maxAvailWidth && maxAvailWidth > 20) {
            while (labelToDraw.length > 4 && ctx.measureText(labelToDraw + "...").width > maxAvailWidth) {
              labelToDraw = labelToDraw.slice(0, -1);
            }
            labelToDraw = labelToDraw + "...";
            textWidth = ctx.measureText(labelToDraw).width;
          }

          const lineEndX = Math.min(maxX - textWidth - 4, Math.max(item.kneeX + 12, item.lineStartX + 10));
          const textX = lineEndX + 4;

          // Draw leader line
          ctx.beginPath();
          ctx.moveTo(item.lineStartX, item.lineStartY);
          ctx.lineTo(item.kneeX, item.y);
          ctx.lineTo(lineEndX, item.y);
          ctx.strokeStyle = item.sliceColor;
          ctx.lineWidth = 1.5;
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.stroke();

          // Anchor point
          ctx.beginPath();
          ctx.arc(item.lineStartX, item.lineStartY, 2.5, 0, Math.PI * 2);
          ctx.fillStyle = item.sliceColor;
          ctx.fill();

          // Text
          ctx.textAlign = "left";
          ctx.fillStyle = "#1F2937";
          ctx.fillText(labelToDraw, textX, item.y);
        } else {
          // Available space to the left before canvas edge or left legend
          const maxAvailWidth = item.kneeX - minX - 16;
          // If legend is showing on the left or space is tight, use short text
          if (textWidth > maxAvailWidth || (isLegendDisplay && legendPos === "left")) {
            labelToDraw = item.shortText;
            textWidth = ctx.measureText(labelToDraw).width;
          }

          // If still tight, truncate
          if (textWidth > maxAvailWidth && maxAvailWidth > 20) {
            while (labelToDraw.length > 4 && ctx.measureText("..." + labelToDraw).width > maxAvailWidth) {
              labelToDraw = labelToDraw.slice(1);
            }
            labelToDraw = "..." + labelToDraw;
            textWidth = ctx.measureText(labelToDraw).width;
          }

          const lineEndX = Math.max(minX + textWidth + 4, Math.min(item.kneeX - 12, item.lineStartX - 10));
          const textX = lineEndX - 4;

          // Draw leader line
          ctx.beginPath();
          ctx.moveTo(item.lineStartX, item.lineStartY);
          ctx.lineTo(item.kneeX, item.y);
          ctx.lineTo(lineEndX, item.y);
          ctx.strokeStyle = item.sliceColor;
          ctx.lineWidth = 1.5;
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.stroke();

          // Anchor point
          ctx.beginPath();
          ctx.arc(item.lineStartX, item.lineStartY, 2.5, 0, Math.PI * 2);
          ctx.fillStyle = item.sliceColor;
          ctx.fill();

          // Text
          ctx.textAlign = "right";
          ctx.fillStyle = "#1F2937";
          ctx.fillText(labelToDraw, textX, item.y);
        }
      };

      leftItems.forEach(drawOutsideItem);
      rightItems.forEach(drawOutsideItem);
    }

    ctx.restore();
  }
};

function drawRoundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  if (typeof (ctx as any).roundRect === "function") {
    (ctx as any).roundRect(x, y, w, h, r);
  } else {
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
  }
}

const axisTickTooltipPlugin = {
  id: "axisTickTooltipPlugin",
  afterEvent(chart: any, args: any) {
    const { event } = args;
    const type = chart.config?.type?.toLowerCase();
    const isCartesian = !["doughnut", "pie", "polararea", "radar"].includes(type);
    if (!isCartesian) return;

    const xScale = chart.scales?.x;
    const yScale = chart.scales?.y;
    if (!xScale || !yScale) return;

    if (event.type === "mouseout" || event.type === "mouseleave") {
      if (chart._hoveredAxisTick) {
        chart._hoveredAxisTick = null;
        if (chart.canvas) chart.canvas.style.cursor = "default";
        chart.draw();
      }
      return;
    }

    if (event.type === "mousemove") {
      const mouseX = event.x;
      const mouseY = event.y;
      if (mouseX === undefined || mouseY === undefined) return;

      let foundTick: { text: string; x: number; y: number; isYAxis?: boolean } | null = null;

      // Check X-axis tick hover
      if (mouseY >= xScale.top - 4 && mouseY <= chart.height) {
        const ticks = xScale.ticks || [];
        let minDistance = Infinity;
        let bestTickIndex = -1;

        for (let i = 0; i < ticks.length; i++) {
          const tickX = xScale.getPixelForTick(i);
          const dist = Math.abs(tickX - mouseX);
          if (dist < minDistance) {
            minDistance = dist;
            bestTickIndex = i;
          }
        }

        if (bestTickIndex >= 0 && minDistance < 32) {
          const tick = ticks[bestTickIndex];
          const dataIndex = tick.value !== undefined ? tick.value : bestTickIndex;
          const fullText = chart.data?.labels?.[dataIndex] ?? tick.label;
          if (fullText && typeof fullText === "string") {
            const tickX = xScale.getPixelForTick(bestTickIndex);
            foundTick = {
              text: fullText,
              x: tickX,
              y: xScale.top,
              isYAxis: false,
            };
          }
        }
      }

      // Check Y-axis tick hover for horizontal bar charts
      if (!foundTick && mouseX <= yScale.right + 6 && mouseX >= 0) {
        const isHorizontal = chart.options?.indexAxis === "y";
        if (isHorizontal) {
          const ticks = yScale.ticks || [];
          let minDistance = Infinity;
          let bestTickIndex = -1;

          for (let i = 0; i < ticks.length; i++) {
            const tickY = yScale.getPixelForTick(i);
            const dist = Math.abs(tickY - mouseY);
            if (dist < minDistance) {
              minDistance = dist;
              bestTickIndex = i;
            }
          }

          if (bestTickIndex >= 0 && minDistance < 22) {
            const tick = ticks[bestTickIndex];
            const dataIndex = tick.value !== undefined ? tick.value : bestTickIndex;
            const fullText = chart.data?.labels?.[dataIndex] ?? tick.label;
            if (fullText && typeof fullText === "string") {
              const tickY = yScale.getPixelForTick(bestTickIndex);
              foundTick = {
                text: fullText,
                x: yScale.right + 8,
                y: tickY,
                isYAxis: true,
              };
            }
          }
        }
      }

      const prev = chart._hoveredAxisTick;
      if (foundTick) {
        if (chart.canvas) chart.canvas.style.cursor = "pointer";
        if (!prev || prev.text !== foundTick.text || Math.abs(prev.x - foundTick.x) > 2 || Math.abs(prev.y - foundTick.y) > 2) {
          chart._hoveredAxisTick = foundTick;
          chart.draw();
        }
      } else {
        if (prev) {
          chart._hoveredAxisTick = null;
          if (chart.canvas) chart.canvas.style.cursor = "default";
          chart.draw();
        }
      }
    }
  },
  afterDraw(chart: any) {
    const tickInfo = chart._hoveredAxisTick;
    if (!tickInfo || !tickInfo.text) return;

    const { ctx } = chart;
    ctx.save();

    const text = String(tickInfo.text);
    ctx.font = "600 11px system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
    const textWidth = ctx.measureText(text).width;
    const paddingX = 10;
    const tooltipWidth = textWidth + paddingX * 2;
    const tooltipHeight = 24;

    let tooltipX = tickInfo.x - tooltipWidth / 2;
    let tooltipY = tickInfo.y - tooltipHeight - 8;

    if (tickInfo.isYAxis) {
      tooltipX = tickInfo.x + 6;
      tooltipY = tickInfo.y - tooltipHeight / 2;
    }

    // Keep tooltip within canvas boundaries
    if (tooltipX < 6) tooltipX = 6;
    if (tooltipX + tooltipWidth > chart.width - 6) {
      tooltipX = chart.width - tooltipWidth - 6;
    }
    if (tooltipY < 6) {
      tooltipY = tickInfo.y + 14;
    }

    const radius = 6;

    // Draw shadow
    ctx.shadowColor = "rgba(0, 0, 0, 0.35)";
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;

    // Draw tooltip background
    ctx.fillStyle = "rgba(15, 23, 42, 0.96)";
    ctx.beginPath();
    drawRoundedRect(ctx, tooltipX, tooltipY, tooltipWidth, tooltipHeight, radius);
    ctx.fill();

    // Subtle border
    ctx.shadowColor = "transparent";
    ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
    ctx.lineWidth = 1;
    ctx.stroke();

    // Draw pointer arrow
    if (!tickInfo.isYAxis) {
      const arrowX = Math.max(tooltipX + 10, Math.min(tooltipX + tooltipWidth - 10, tickInfo.x));
      ctx.fillStyle = "rgba(15, 23, 42, 0.96)";
      ctx.beginPath();
      if (tooltipY < tickInfo.y) {
        // Arrow pointing down towards tick
        ctx.moveTo(arrowX - 5, tooltipY + tooltipHeight);
        ctx.lineTo(arrowX + 5, tooltipY + tooltipHeight);
        ctx.lineTo(arrowX, tooltipY + tooltipHeight + 5);
      } else {
        // Arrow pointing up
        ctx.moveTo(arrowX - 5, tooltipY);
        ctx.lineTo(arrowX + 5, tooltipY);
        ctx.lineTo(arrowX, tooltipY - 5);
      }
      ctx.closePath();
      ctx.fill();
    }

    // Draw text
    ctx.fillStyle = "#FFFFFF";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, tooltipX + tooltipWidth / 2, tooltipY + tooltipHeight / 2);

    ctx.restore();
  }
};

ChartJS.register(...registerables, pieSliceLabelsPlugin, axisTickTooltipPlugin);

function hexToRGBA(hex: string, alpha: number): string {
  if (!hex || typeof hex !== "string") return `rgba(16, 185, 129, ${alpha})`;
  let clean = hex.replace("#", "").trim();
  if (clean.length === 3) {
    clean = clean.split("").map((c) => c + c).join("");
  }
  if (clean.length !== 6) return `rgba(16, 185, 129, ${alpha})`;
  const r = parseInt(clean.substring(0, 2), 16);
  const g = parseInt(clean.substring(2, 4), 16);
  const b = parseInt(clean.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

interface DynamicChartProps {
  type?: string;
  defaultType?: string;
  data: any;
  options?: any;
  height?: number | string;
}

export function normalizeChartType(rawType?: string, defaultType: string = "bar"): string {
  if (!rawType) return defaultType.toLowerCase();
  const lower = rawType.toLowerCase().trim();

  if (lower.includes("polar")) return "polararea";
  if (lower.includes("pie")) return "pie";
  if (lower.includes("half") && (lower.includes("doughnut") || lower.includes("donut"))) return "halfdoughnut";
  if (lower.includes("halfdoughnut") || lower.includes("halfdonut")) return "halfdoughnut";
  if (lower.includes("doughnut") || lower.includes("donut")) return "doughnut";
  if (lower.includes("gauge") || lower.includes("speedometer")) return "gauge";
  if (lower.includes("funnel")) return "funnel";
  if (lower.includes("floating")) return "floating-bar";
  if (lower.includes("horizontal")) {
    if (lower.includes("stacked")) return "horizontal-stacked-bar";
    return "horizontal-bar";
  }
  if (lower.includes("stacked") && lower.includes("horizontal")) return "horizontal-stacked-bar";
  if (lower.includes("stacked") && lower.includes("group")) return "stacked-bar-groups";
  if (lower.includes("stacked") && lower.includes("bar")) return "stacked-bar";
  if (lower.includes("stacked") && lower.includes("area")) return "stacked-area";
  if (lower.includes("progress")) return "progressive-line";
  if (lower.includes("area")) return "area";
  if (lower.includes("vertical") && lower.includes("bar")) return "bar";
  if (lower.includes("line")) return "line";
  if (lower.includes("bar")) return "bar";
  if (lower.includes("radar")) return "radar";
  if (lower.includes("bubble")) return "bubble";
  if (lower.includes("scatter")) return "scatter";

  return defaultType.toLowerCase();
}

const VALID_CHART_TYPES = [
  "funnel",
  "line",
  "progressiveline",
  "progressive-line",
  "area",
  "stackedarea",
  "stacked-area",
  "bar",
  "verticalbar",
  "vertical-bar",
  "horizontalbar",
  "horizontal-bar",
  "horizontalstackedbar",
  "horizontal-stacked-bar",
  "stackedhorizontalbar",
  "stacked-horizontal-bar",
  "stackedbar",
  "stacked-bar",
  "stackedbargroups",
  "stacked-bar-groups",
  "floatingbar",
  "floating-bar",
  "doughnut",
  "halfdoughnut",
  "half-doughnut",
  "halfdonut",
  "half-donut",
  "gauge",
  "pie",
  "polararea",
  "polar",
  "radar",
  "bubble",
  "scatter"
];

export default function DynamicChart({ type, defaultType = "bar", data, options = {}, height }: DynamicChartProps) {
  let isDark = false;
  try {
    const theme = useTheme();
    isDark = theme.isDark;
  } catch {
    isDark = typeof document !== "undefined" && document.documentElement.classList.contains("dark");
  }

  // Normalize type
  let chartType = normalizeChartType(type || defaultType, defaultType);

  if (!VALID_CHART_TYPES.includes(chartType)) {
    chartType = defaultType.toLowerCase();
  }

  // Sanitize data for coordinate-based charts (scatter, bubble) or area charts
  let sanitizedData = { ...data };
  const typeLower = chartType.toLowerCase();
  const isArea = ["area", "stackedarea", "stacked-area"].includes(typeLower);
  const isStandardLine = typeLower === "line";

  if (isArea && sanitizedData.datasets) {
    sanitizedData.datasets = sanitizedData.datasets.map((dataset: any) => {
      let bg = dataset.backgroundColor;
      if (typeof bg === "string") {
        const solidColor = bg;
        bg = (context: any) => {
          const chart = context.chart;
          const { ctx, chartArea } = chart;
          if (!chartArea) return hexToRGBA(solidColor, 0.40);
          const gradient = ctx.createLinearGradient(0, chartArea.bottom, 0, chartArea.top);
          gradient.addColorStop(0, hexToRGBA(solidColor, 0.02));
          gradient.addColorStop(1, hexToRGBA(solidColor, 0.40));
          return gradient;
        };
      }

      return {
        ...dataset,
        backgroundColor: bg,
        borderColor: dataset.borderColor || (typeof bg === "string" ? bg : undefined),
        fill: true,
        pointRadius: dataset.pointRadius !== undefined ? dataset.pointRadius : 1.5,
        pointHoverRadius: dataset.pointHoverRadius !== undefined ? dataset.pointHoverRadius : 5,
      };
    });
  } else if (isStandardLine && sanitizedData.datasets) {
    sanitizedData.datasets = sanitizedData.datasets.map((dataset: any) => ({
      ...dataset,
      fill: false,
      pointRadius: dataset.pointRadius !== undefined ? dataset.pointRadius : 4,
      pointHoverRadius: dataset.pointHoverRadius !== undefined ? dataset.pointHoverRadius : 7,
      pointBackgroundColor: dataset.pointBackgroundColor || "#FFFFFF",
      pointBorderColor: dataset.pointBorderColor || dataset.borderColor,
      pointBorderWidth: dataset.pointBorderWidth !== undefined ? dataset.pointBorderWidth : 2,
    }));
  }

  if (chartType === "scatter") {
    sanitizedData.datasets = data.datasets.map((dataset: any) => {
      if (Array.isArray(dataset.data) && typeof dataset.data[0] === "number") {
        return {
          ...dataset,
          data: dataset.data.map((val: number, idx: number) => ({ x: idx, y: val }))
        };
      }
      return dataset;
    });
  } else if (chartType === "bubble") {
    sanitizedData.datasets = data.datasets.map((dataset: any) => {
      if (Array.isArray(dataset.data) && typeof dataset.data[0] === "number") {
        const maxVal = Math.max(...dataset.data) || 1;
        return {
          ...dataset,
          data: dataset.data.map((val: number, idx: number) => ({
            x: idx,
            y: val,
            r: Math.max(6, Math.min(24, (val / maxVal) * 24)) // Scale radius between 6 and 24
          }))
        };
      }
      return dataset;
    });
  }

  const isProgressive = ["progressiveline", "progressive-line"].includes(typeLower);

  if (isProgressive && sanitizedData.datasets) {
    sanitizedData.datasets = sanitizedData.datasets.map((dataset: any) => {
      let mappedData = dataset.data;
      if (Array.isArray(dataset.data)) {
        if (typeof dataset.data[0] === "number") {
          mappedData = dataset.data.map((val: number, idx: number) => ({ x: idx, y: val }));
        } else if (dataset.data[0] && typeof dataset.data[0] === "object" && !("x" in dataset.data[0])) {
          mappedData = dataset.data.map((item: any, idx: number) => ({ x: idx, y: item.y ?? item.value ?? 0 }));
        }
      }
      return {
        ...dataset,
        data: mappedData,
        radius: 0,
        pointRadius: 0,
        pointHoverRadius: 6,
        borderWidth: dataset.borderWidth || 1.5,
        fill: false,
        tension: dataset.tension !== undefined ? dataset.tension : 0.3,
      };
    });
  }

  const isPie = chartType === "pie";

  if (isPie && sanitizedData.datasets) {
    const DEFAULT_COLORS = ["#CB4335", "#1F618D", "#F1C40F", "#27AE60", "#884EA0", "#D35400", "#2E86C1", "#138D75", "#E67E22", "#5D6D7E"];
    sanitizedData.datasets = sanitizedData.datasets.map((dataset: any) => {
      let bgColors: string[] = [];
      if (Array.isArray(dataset.backgroundColor)) {
        bgColors = dataset.backgroundColor.map((c: any, idx: number) => typeof c === "string" ? c : DEFAULT_COLORS[idx % DEFAULT_COLORS.length]);
      } else if (typeof dataset.backgroundColor === "string") {
        bgColors = (dataset.data || []).map(() => dataset.backgroundColor);
      } else if (Array.isArray(sanitizedData.categoryColors)) {
        bgColors = [...sanitizedData.categoryColors];
      } else {
        bgColors = (dataset.data || []).map((_: any, idx: number) => DEFAULT_COLORS[idx % DEFAULT_COLORS.length]);
      }
      return {
        ...dataset,
        backgroundColor: bgColors,
        originalColors: [...bgColors],
        borderColor: dataset.borderColor || "#FFFFFF",
        borderWidth: dataset.borderWidth !== undefined ? dataset.borderWidth : 1,
      };
    });
  }

  // Floating Bars transformation: data values as [start, end] pairs
  const isFloatingBar = ["floatingbar", "floating-bar"].includes(typeLower);
  if (isFloatingBar && sanitizedData.datasets) {
    sanitizedData.datasets = sanitizedData.datasets.map((dataset: any) => {
      const rawData = Array.isArray(dataset.data) ? dataset.data : [];
      const floatingData = rawData.map((val: any) => {
        if (Array.isArray(val) && val.length >= 2) return val;
        const num = Number(val);
        if (isNaN(num)) return [0, 0];
        const start = Math.round(num * 0.35);
        return num >= 0 ? [start, num] : [num, start];
      });
      return {
        ...dataset,
        data: floatingData,
      };
    });
  }

  // Stacked Bar transformation: assign single stack to combine all datasets vertically or horizontally into one stacked bar
  const isStackedBar = [
    "stackedbar",
    "stacked-bar",
    "horizontalstackedbar",
    "horizontal-stacked-bar",
    "stackedhorizontalbar",
    "stacked-horizontal-bar",
  ].includes(typeLower);
  if (isStackedBar && sanitizedData.datasets) {
    sanitizedData.datasets = sanitizedData.datasets.map((dataset: any) => ({
      ...dataset,
      stack: "single_stack",
    }));
  }

  // Stacked Bar with Groups transformation: assign group stacks
  const isStackedBarGroups = ["stackedbargroups", "stacked-bar-groups"].includes(typeLower);
  if (isStackedBarGroups && sanitizedData.datasets) {
    if (sanitizedData.datasets.length === 2) {
      const d0 = sanitizedData.datasets[0];
      const d1 = sanitizedData.datasets[1];

      const makeTiers = (d: any, groupName: string) => {
        const orig = d.originalData || d.data || [];
        const baseData = orig.map((v: any) => Math.round(Number(v || 0) * 0.6));
        const remData = orig.map((v: any, i: number) => Number(v || 0) - baseData[i]);

        const baseCol = typeof d.borderColor === "string" ? d.borderColor : (typeof d.pointBorderColor === "string" ? d.pointBorderColor : "#3B82F6");

        const tier1 = {
          ...d,
          label: `${d.label} (Base)`,
          data: baseData,
          stack: groupName,
        };

        const tier2 = {
          ...d,
          label: `${d.label} (Growth)`,
          data: remData,
          stack: groupName,
          backgroundColor: (ctx: any) => {
            const chart = ctx.chart;
            const { ctx: canvasCtx, chartArea } = chart;
            const top = chartArea ? chartArea.top : 0;
            const bottom = chartArea ? chartArea.bottom : (chart.height || 300);
            if (!chartArea || bottom <= top) {
              return hexToRGBA(baseCol, 0.45);
            }
            const gradient = canvasCtx.createLinearGradient(0, bottom, 0, top);
            gradient.addColorStop(0, hexToRGBA(baseCol, 0.15));
            gradient.addColorStop(1, hexToRGBA(baseCol, 0.5));
            return gradient;
          },
        };
        return [tier1, tier2];
      };

      sanitizedData.datasets = [
        ...makeTiers(d0, "Stack 0"),
        ...makeTiers(d1, "Stack 1"),
      ];
    } else {
      sanitizedData.datasets = sanitizedData.datasets.map((dataset: any, idx: number) => {
        const stack = dataset.stack || `Stack ${Math.floor(idx / 2)}`;
        return {
          ...dataset,
          stack,
        };
      });
    }
  }

  // Vertical Bar: remove stack to guarantee side-by-side unstacked bars
  const isVerticalBar = ["bar", "verticalbar", "vertical-bar"].includes(typeLower);
  if (isVerticalBar && sanitizedData.datasets) {
    sanitizedData.datasets = sanitizedData.datasets.map((dataset: any) => {
      const copy = { ...dataset };
      delete copy.stack;
      return copy;
    });
  }

  const sanitizedOptions = {
    ...options,
    scales: options.scales
      ? {
          ...options.scales,
          x: options.scales.x ? { ...options.scales.x } : {},
          y: options.scales.y ? { ...options.scales.y } : {},
        }
      : { x: {}, y: {} },
  };

  // Set horizontal axis configuration
  const isHorizontal = [
    "horizontalbar",
    "horizontal-bar",
    "horizontalstackedbar",
    "horizontal-stacked-bar",
    "stackedhorizontalbar",
    "stacked-horizontal-bar",
  ].includes(typeLower);

  if (isHorizontal) {
    sanitizedOptions.indexAxis = "y";
  } else {
    sanitizedOptions.indexAxis = "x";
  }

  // Set stacked options
  const isStacked = [
    "stackedbar",
    "stacked-bar",
    "horizontalstackedbar",
    "horizontal-stacked-bar",
    "stackedhorizontalbar",
    "stacked-horizontal-bar",
    "stackedbargroups",
    "stacked-bar-groups",
    "stackedarea",
    "stacked-area",
  ].includes(typeLower);
  if (isStacked) {
    sanitizedOptions.scales.x.stacked = true;
    sanitizedOptions.scales.y.stacked = true;
  } else {
    sanitizedOptions.scales.x.stacked = false;
    sanitizedOptions.scales.y.stacked = false;
  }

  // Set half doughnut options
  if (["half-doughnut", "halfdoughnut", "halfdonut", "half-donut", "gauge"].includes(typeLower)) {
    sanitizedOptions.circumference = 180;
    const baseRotation = -90;
    const userRotation = Number(options.rotation || sanitizedOptions.chartConfig?.rotation || 0);
    sanitizedOptions.rotation = baseRotation + userRotation;
  } else {
    sanitizedOptions.circumference = 360;
    const userRotation = Number(options.rotation || sanitizedOptions.chartConfig?.rotation || 0);
    sanitizedOptions.rotation = userRotation;
  }

  // Omit scales for radial/arc charts (Doughnut, Pie, PolarArea, Radar) to prevent Chart.js layout warnings
  const isRadial = ["doughnut", "half-doughnut", "halfdoughnut", "halfdonut", "half-donut", "gauge", "pie", "polararea", "radar"].includes(chartType) || ["doughnut", "half-doughnut", "halfdoughnut", "halfdonut", "half-donut", "gauge", "pie", "polararea", "radar"].includes(typeLower);
  if (isRadial && sanitizedOptions.scales) {
    delete sanitizedOptions.scales;
  }

  // Set theme-aware scale grid lines, tick colors, and borders
  const gridLineColor = isDark ? "rgba(255, 255, 255, 0.08)" : "#F3F4F6";
  const axisTickColor = isDark ? "#94A3B8" : "#6B7280";
  const axisBorderColor = isDark ? "rgba(255, 255, 255, 0.12)" : "rgba(0, 0, 0, 0.08)";

  if (!isRadial && sanitizedOptions.scales) {
    Object.keys(sanitizedOptions.scales).forEach((key) => {
      const scale = sanitizedOptions.scales[key];
      if (scale && typeof scale === "object") {
        if (!scale.grid) scale.grid = {};
        if (
          !scale.grid.color ||
          scale.grid.color === "#F3F4F6" ||
          scale.grid.color === "#ffffff" ||
          scale.grid.color === "#fff" ||
          scale.grid.color === "white" ||
          isDark
        ) {
          scale.grid.color = gridLineColor;
        }

        if (!scale.ticks) scale.ticks = {};
        if (!scale.ticks.color || scale.ticks.color === "#6B7280" || isDark) {
          scale.ticks.color = axisTickColor;
        }
        if (key === "x") {
          if (scale.ticks.autoSkip === undefined) scale.ticks.autoSkip = true;
          if (scale.ticks.maxRotation === undefined) scale.ticks.maxRotation = 45;
          if (scale.ticks.minRotation === undefined) scale.ticks.minRotation = 0;
          if (!scale.ticks.callback) {
            scale.ticks.callback = function (this: any, val: any) {
              const rawLabel = this.getLabelForValue ? this.getLabelForValue(val) : String(val);
              if (typeof rawLabel === "string" && rawLabel.length > 14) {
                return rawLabel.slice(0, 13) + "…";
              }
              return rawLabel;
            };
          }
        }

        if (!scale.border) scale.border = {};
        if (!scale.border.color || isDark) {
          scale.border.color = axisBorderColor;
        }

        if (scale.title) {
          if (!scale.title.color || scale.title.color === "#6B7280" || isDark) {
            scale.title.color = isDark ? "#CBD5E1" : "#6B7280";
          }
        }
      }
    });
  }

  if (isDark) {
    if (!sanitizedOptions.plugins) sanitizedOptions.plugins = {};
    if (!sanitizedOptions.plugins.tooltip) sanitizedOptions.plugins.tooltip = {};
    sanitizedOptions.plugins.tooltip = {
      backgroundColor: "rgba(15, 23, 42, 0.95)",
      borderColor: "rgba(255, 255, 255, 0.12)",
      borderWidth: 1,
      titleColor: "#F8FAFC",
      bodyColor: "#E2E8F0",
      ...sanitizedOptions.plugins.tooltip,
    };
  }

  // Configure Pie Chart legend & events hooks matching Chart.js Events sample
  if (isPie) {
    if (!sanitizedOptions.plugins) {
      sanitizedOptions.plugins = {};
    }
    const existingLegend = sanitizedOptions.plugins.legend || {};

    const handleHover = (_evt: any, item: any, legend: any) => {
      const dataset = legend.chart.data.datasets?.[0];
      if (!dataset || !Array.isArray(dataset.backgroundColor)) return;
      if (!dataset.originalColors) {
        dataset.originalColors = [...dataset.backgroundColor];
      }
      const orig = dataset.originalColors;
      dataset.backgroundColor = orig.map((c: string, idx: number) => {
        if (idx === item.index) {
          return c.length === 9 ? c.slice(0, 7) : c;
        }
        return (c.startsWith("#") && c.length === 7) ? c + "4D" : c;
      });
      legend.chart.update();
    };

    const handleLeave = (_evt: any, _item: any, legend: any) => {
      const dataset = legend.chart.data.datasets?.[0];
      if (!dataset || !dataset.originalColors) return;
      dataset.backgroundColor = [...dataset.originalColors];
      legend.chart.update();
    };

    sanitizedOptions.plugins.legend = {
      display: existingLegend.display !== false,
      align: 'center' as const,
      onClick: (_e: any, legendItem: any, legend: any) => {
        if (legendItem.index !== undefined) {
          legend.chart.toggleDataVisibility(legendItem.index);
          legend.chart.update();
        }
      },
      ...existingLegend,
      position: existingLegend.position || ('right' as const),
      onHover: handleHover,
      onLeave: handleLeave,
      labels: {
        usePointStyle: false,
        boxWidth: 32,
        boxHeight: 10,
        padding: 12,
        font: {
          family: "system-ui, sans-serif",
          size: 11,
          weight: "500",
        },
        ...(existingLegend.labels || {}),
      },
    };

    sanitizedOptions.layout = {
      ...(sanitizedOptions.layout || {}),
      padding: {
        top: 20,
        bottom: 12,
        left: 20,
        right: 16,
        ...(sanitizedOptions.layout?.padding || {}),
      },
    };
  } else if (["doughnut", "halfdoughnut", "half-doughnut", "halfdonut", "half-donut", "polararea", "polar"].includes(typeLower)) {
    sanitizedOptions.layout = {
      ...(sanitizedOptions.layout || {}),
      padding: {
        top: 20,
        bottom: 16,
        left: 20,
        right: 20,
        ...(sanitizedOptions.layout?.padding || {}),
      },
    };
  }

  if (isProgressive) {
    const dataCount = (sanitizedData.datasets?.[0]?.data?.length) || 10;
    const totalDuration = Math.min(10000, Math.max(3000, dataCount * 40));
    const delayBetweenPoints = totalDuration / Math.max(dataCount, 1);

    const previousY = (ctx: any) => {
      if (ctx.index === 0) {
        const val = typeof ctx.raw === 'number' ? ctx.raw : (ctx.raw?.y ?? 100);
        return ctx.chart?.scales?.y?.getPixelForValue ? ctx.chart.scales.y.getPixelForValue(val) : 0;
      }
      const meta = ctx.chart?.getDatasetMeta ? ctx.chart.getDatasetMeta(ctx.datasetIndex) : null;
      return meta?.data?.[ctx.index - 1] ? meta.data[ctx.index - 1].getProps(['y'], true).y : 0;
    };

    sanitizedOptions.animation = {
      x: {
        type: 'number',
        easing: 'linear',
        duration: delayBetweenPoints,
        from: NaN,
        delay(ctx: any) {
          if (ctx.type !== 'data' || ctx.xStarted) {
            return 0;
          }
          ctx.xStarted = true;
          return ctx.index * delayBetweenPoints;
        }
      },
      y: {
        type: 'number',
        easing: 'linear',
        duration: delayBetweenPoints,
        from: previousY,
        delay(ctx: any) {
          if (ctx.type !== 'data' || ctx.yStarted) {
            return 0;
          }
          ctx.yStarted = true;
          return ctx.index * delayBetweenPoints;
        }
      }
    };

    sanitizedOptions.interaction = {
      intersect: false,
      mode: 'index',
    };

    if (!sanitizedOptions.scales) sanitizedOptions.scales = {};
    const originalLabels = data.labels || [];
    sanitizedOptions.scales.x = {
      ...(sanitizedOptions.scales.x || {}),
      type: 'linear',
      grid: {
        display: true,
        color: gridLineColor,
        drawTicks: false,
        borderDash: [4, 4],
      },
      ticks: {
        color: axisTickColor,
        ...(sanitizedOptions.scales.x?.ticks || {}),
        callback: (val: any) => {
          const index = Math.round(Number(val));
          if (originalLabels[index] !== undefined) {
            return originalLabels[index];
          }
          return val;
        }
      }
    };
  }

  return renderChart(chartType, sanitizedData, sanitizedOptions, height);
}

function renderChart(chartType: string, data: any, options: any, height?: number | string) {
  const typeLower = normalizeChartType(chartType, "bar");
  switch (typeLower) {
    case "funnel":
      return <FunnelChart key="funnel-chart" data={data} options={options} height={height} onDrilldown={data?.onRowClick || options?.onClick} />;
    case "line":
    case "progressiveline":
    case "progressive-line":
    case "area":
    case "stackedarea":
    case "stacked-area":
      return <Line key={`line-chart-${typeLower}`} redraw={true} data={data} options={options} height={height} />;
    case "bar":
    case "verticalbar":
    case "vertical-bar":
    case "horizontalbar":
    case "horizontal-bar":
    case "horizontalstackedbar":
    case "horizontal-stacked-bar":
    case "stackedhorizontalbar":
    case "stacked-horizontal-bar":
    case "stackedbar":
    case "stacked-bar":
    case "stackedbargroups":
    case "stacked-bar-groups":
    case "floatingbar":
    case "floating-bar":
      return <Bar key={`bar-chart-${typeLower}`} redraw={true} data={data} options={options} height={height} />;
    case "gauge":
      return <GaugeChart key="gauge-chart" data={data} options={options} height={height} onDrilldown={data?.onRowClick || options?.onClick} />;
    case "halfdoughnut":
    case "half-doughnut":
    case "halfdonut":
    case "half-donut":
      return <Doughnut key="half-doughnut-chart" redraw={true} data={data} options={options} height={height} />;
    case "doughnut":
      return <Doughnut key="doughnut-chart" redraw={true} data={data} options={options} height={height} />;
    case "pie":
      return <Pie key="pie-chart" redraw={true} data={data} options={options} height={height} />;
    case "polararea":
    case "polar":
      return <PolarArea key="polar-chart" redraw={true} data={data} options={options} height={height} />;
    case "radar":
      return <Radar key="radar-chart" redraw={true} data={data} options={options} height={height} />;
    case "bubble":
      return <Bubble key="bubble-chart" redraw={true} data={data} options={options} height={height} />;
    case "scatter":
      return <Scatter key="scatter-chart" redraw={true} data={data} options={options} height={height} />;
    default:
      return <Bar key={`bar-chart-${typeLower}`} redraw={true} data={data} options={options} height={height} />;
  }
}
