export const formatColumnHeader = (key: string) => {
    if (!key) return "";
    if (key.includes(" ")) {
        return key.trim();
    }
    const result = key
        .replace(/([A-Z])/g, " $1")
        .replace(/_/g, " ")
        .trim();
    return result.charAt(0).toUpperCase() + result.slice(1);
};

const EXCLUDED_EXPORT_COLUMNS = new Set([
    "isdrilldownenable",
    "isredirectenable",
    "redirectformid",
    "redirectrefrenceid",
    "redirectreferenceid",
    "drilldownstoreprocedure",
    "totalcount",
    "totalrecords",
    "groupby",
    "othercritarea",
    "othercriteria",
    "drilldowncritarea",
    "cellcolor",
    "rowcolor",
    "bgcolor",
    "backgroundcolor",
]);

export const stripHtml = (htmlStr: any): string => {
    if (htmlStr === null || htmlStr === undefined) return "";
    const str = String(htmlStr).trim();
    if (!str) return "";

    // Fast check: if no html tag and no html entity, return as is
    if (!str.includes("<") && !str.includes("&")) {
        return str;
    }

    let text = str;

    // Use browser DOMParser if available to extract clean text and decode all entities (e.g. &#9888;, &#9733;, &nbsp;)
    if (typeof document !== "undefined") {
        try {
            const doc = new DOMParser().parseFromString(str, "text/html");
            text = doc.body.textContent || doc.body.innerText || "";
        } catch {
            // fallback to regex below
        }
    }

    // Secondary regex cleanup to remove any lingering tags or entities
    text = text
        .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
        .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
        .replace(/<[^>]+>/g, "")
        .replace(/&nbsp;/gi, " ")
        .replace(/&amp;/gi, "&")
        .replace(/&lt;/gi, "<")
        .replace(/&gt;/gi, ">")
        .replace(/&quot;/gi, '"')
        .replace(/&#39;/gi, "'")
        .replace(/&#(\d+);/g, (_m, code) => String.fromCharCode(parseInt(code, 10)))
        .replace(/&#x([0-9a-fA-F]+);/g, (_m, code) => String.fromCharCode(parseInt(code, 16)))
        .trim();

    return text;
};

export const exportToExcel = (
    title: string,
    rows: any[],
    _chartCanvasElement?: HTMLCanvasElement | null
) => {
    if (!rows || rows.length === 0) return;

    // Filter out internal metadata/styling columns from export
    const cols = Object.keys(rows[0]).filter(
        (col) => !EXCLUDED_EXPORT_COLUMNS.has(col.toLowerCase())
    );

    if (cols.length === 0) return;

    const cleanTitle = title.trim().replace(/[^a-zA-Z0-9- _]/g, "");

    // ── Build ultra-clean CSV tabular data (no XML/HTML bloat, file size < 20 KB) ──
    const headerRow = cols
        .map((col) => `"${formatColumnHeader(col).replace(/"/g, '""')}"`)
        .join(",");

    const dataRows = rows.map((row) => {
        return cols
            .map((col) => {
                const val = row[col];
                if (val === null || val === undefined) return '""';
                let strVal = stripHtml(val);
                // Escape double quotes inside values
                strVal = strVal.replace(/"/g, '""');
                return `"${strVal}"`;
            })
            .join(",");
    });

    // Prepend UTF-8 BOM (\uFEFF) so Excel opens multilingual/special characters seamlessly
    const csvContent = "\uFEFF" + [headerRow, ...dataRows].join("\r\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `${cleanTitle}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
};

export const exportToPDF = async (
    element: HTMLElement | null,
    title: string,
    beforeCapture?: () => void,
    afterCapture?: () => void
) => {
    if (!element) return;

    if (beforeCapture) beforeCapture();

    try {
        const [html2canvas, { jsPDF }] = await Promise.all([
            import("html2canvas").then(m => m.default),
            import("jspdf")
        ]);

        const canvas = await html2canvas(element, {
            scale: 2,
            useCORS: true,
            backgroundColor: "#ffffff",
            logging: false
        });

        if (afterCapture) afterCapture();

        const imgData = canvas.toDataURL("image/png");
        const imgWidth = canvas.width;
        const imgHeight = canvas.height;
        
        const pdf = new jsPDF({
            orientation: "landscape",
            unit: "mm",
            format: "a4"
        });
        
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        
        const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
        const width = imgWidth * ratio;
        const height = imgHeight * ratio;
        
        const x = (pdfWidth - width) / 2;
        const y = (pdfHeight - height) / 2;
        
        pdf.addImage(imgData, "PNG", x, y, width, height);
        
        const cleanTitle = title.trim().replace(/[^a-zA-Z0-9- _]/g, "");
        pdf.save(`${cleanTitle}.pdf`);
    } catch (error) {
        console.error("PDF generation failed:", error);
        if (afterCapture) afterCapture();
    }
};
