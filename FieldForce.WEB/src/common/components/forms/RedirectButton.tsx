import React, { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faInfoCircle, faArrowUpRightFromSquare } from "@fortawesome/free-solid-svg-icons";
import { useMenu } from "../../../menucontext";
import { encrypt } from "../../utils/crypto";
import OffCanvas from "../OffCanvas";

export interface RedirectButtonProps {
  redirectFormId?: number | string | null;
  value?: any;
  fieldName?: string;
  className?: string;
  extraParams?: Record<string, any>;
}

export const findMenuItemByFormId = (items: any[], targetFormId: number): any | null => {
  if (!Array.isArray(items)) return null;
  for (const item of items) {
    if (Number(item.formId) === targetFormId && item.navigationUrl) {
      return item;
    }
    const children = item.subItems || item.children || item.items;
    if (Array.isArray(children) && children.length > 0) {
      const found = findMenuItemByFormId(children, targetFormId);
      if (found) return found;
    }
  }
  return null;
};

const FORM_FALLBACK_URLS: Record<number, { url: string; caption: string }> = {
  101: { url: "/dashboard", caption: "Dashboard" },
  109: { url: "/lead", caption: "Lead" },
  111: { url: "/accounts", caption: "Account" },
  112: { url: "/master/contact", caption: "Contact" },
  159: { url: "/service/service-request", caption: "Service Request" },
};

export const RedirectButton: React.FC<RedirectButtonProps> = ({
  redirectFormId,
  value,
  fieldName,
  className = "",
  extraParams,
}) => {
  const { menuItems } = useMenu();
  const [isOpen, setIsOpen] = useState(false);
  const [targetUrl, setTargetUrl] = useState<string>("");
  const [iframeLoading, setIframeLoading] = useState(true);

  const numFormId = Number(redirectFormId || 0);

  useEffect(() => {
    const handleWindowMessage = (event: MessageEvent) => {
      if (event.data === "close-offcanvas" || event.data?.type === "CLOSE_OFFCANVAS") {
        setIsOpen(false);
      }
    };
    window.addEventListener("message", handleWindowMessage);
    return () => window.removeEventListener("message", handleWindowMessage);
  }, []);

  if (!numFormId || isNaN(numFormId) || numFormId <= 0) return null;

  const menuItem = findMenuItemByFormId(menuItems || [], numFormId);
  const fallback = FORM_FALLBACK_URLS[numFormId];

  const handleOpenOffcanvas = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    // Extract clean numeric/string ID from value if available
    let rawVal = value;
    if (rawVal && typeof rawVal === "object") {
      if (Array.isArray(rawVal) && rawVal.length > 0) {
        rawVal = rawVal[0];
      }
      if (rawVal && typeof rawVal === "object") {
        rawVal =
          rawVal.value ??
          rawVal.id ??
          rawVal.accountMasterId ??
          rawVal.AccountMasterId ??
          rawVal.leadId ??
          rawVal.LeadId ??
          rawVal.contactMasterId ??
          rawVal.ContactMasterId ??
          rawVal.productId ??
          rawVal.ProductId ??
          rawVal.productMasterId ??
          rawVal.ProductMasterId ??
          "";
      }
    }

    let cleanId: string | number | null = null;
    let prefixType = "";
    if (rawVal !== undefined && rawVal !== null && rawVal !== "" && rawVal !== 0 && rawVal !== "0") {
      const strVal = String(rawVal).trim();
      if (strVal.includes("_")) {
        const parts = strVal.split("_");
        prefixType = parts[0].toLowerCase();
        cleanId = parts[1] || parts[0];
      } else if (!isNaN(Number(strVal)) && Number(strVal) > 0) {
        cleanId = strVal;
      }
    }

    const navUrl = menuItem?.navigationUrl || fallback?.url;
    const caption = menuItem?.menuCaption || fallback?.caption || "";
    const description = menuItem?.menuDescription || "";

    let url = "";
    if (navUrl) {
      const fEnc = encrypt(menuItem?.formId || numFormId);
      const pnEnc = encrypt(caption);
      const pdEnc = encrypt(description);
      url = `${navUrl}?f=${fEnc}&pn=${pnEnc}&pd=${pdEnc}`;
    } else {
      url = `/dashboard?formId=${numFormId}`;
    }

    if (cleanId) {
      url += `&id=${cleanId}&mode=edit`;
      if (prefixType === "lead") {
        url += `&leadId=${cleanId}`;
      } else if (prefixType === "account") {
        url += `&accountMasterId=${cleanId}`;
      } else if (prefixType === "product") {
        url += `&productId=${cleanId}&productMasterId=${cleanId}`;
      } else if (prefixType === "contact") {
        url += `&contactMasterId=${cleanId}`;
      }

      if (fieldName) {
        url += `&${fieldName}=${cleanId}`;
        const lower = fieldName.toLowerCase();
        if (lower.includes("account") && !prefixType) {
          url += `&accountMasterId=${cleanId}`;
        } else if (lower.includes("lead") && !prefixType) {
          url += `&leadId=${cleanId}`;
        } else if (lower.includes("contact") && !prefixType) {
          url += `&contactMasterId=${cleanId}`;
        } else if (lower.includes("product") && !prefixType) {
          url += `&productId=${cleanId}&productMasterId=${cleanId}`;
        }
      }
    }

    if (extraParams) {
      Object.entries(extraParams).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== "" && v !== 0 && v !== "0") {
          url += `&${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`;
        }
      });
    }

    // Embed mode so AppLayout suppresses sidebars & headers
    url += `&embedded=true`;

    setTargetUrl(url);
    setIframeLoading(true);
    setIsOpen(true);
  };

  const titleText = menuItem?.menuCaption || fallback?.caption
    ? `View ${menuItem?.menuCaption || fallback?.caption} (${numFormId})`
    : `View Form (${numFormId})`;

  const drawerTitle = menuItem?.menuCaption || fallback?.caption || "Form Details";

  return (
    <>
      <button
        type="button"
        tabIndex={-1}
        title={titleText}
        onClick={handleOpenOffcanvas}
        className={`inline-flex items-center justify-center w-4 h-4 rounded-full text-blue-500 hover:text-blue-700 hover:bg-blue-50 transition-colors focus:outline-none cursor-pointer ${className}`}
      >
        <FontAwesomeIcon icon={faInfoCircle} className="text-[12px]" />
      </button>

      {isOpen && targetUrl && (
        <OffCanvas
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          title={drawerTitle}
          width="w-[95vw]"
          headerExtra={
            <a
              href={targetUrl.replace("&embedded=true", "").replace("embedded=true", "")}
              target="_blank"
              rel="noopener noreferrer"
              title="Open in new tab"
              className="w-7 h-7 flex items-center justify-center rounded-md text-gray-400 dark:text-slate-400 hover:text-gray-600 dark:hover:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
            >
              <FontAwesomeIcon icon={faArrowUpRightFromSquare} className="text-xs" />
            </a>
          }
        >
          <div className="w-full h-full min-h-[calc(100vh-60px)] relative bg-gray-50 dark:bg-slate-900 flex flex-col">
            {iframeLoading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/80 dark:bg-slate-900/90 backdrop-blur-sm z-20 gap-2">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500" />
                <span className="text-xs text-gray-500 dark:text-slate-400 font-medium">Loading {drawerTitle}...</span>
              </div>
            )}
            <iframe
              src={targetUrl}
              title={drawerTitle}
              className="w-full h-full flex-1 border-0 min-h-[calc(100vh-60px)] bg-transparent dark:bg-slate-900"
              style={{ colorScheme: "dark light" }}
              onLoad={() => setIframeLoading(false)}
            />
          </div>
        </OffCanvas>
      )}
    </>
  );
};

export default RedirectButton;
