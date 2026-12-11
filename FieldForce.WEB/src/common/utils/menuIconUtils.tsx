import { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLayerGroup, type IconDefinition } from "@fortawesome/free-solid-svg-icons";
import type { WebMenuItem } from "../../api/services/menuService";
import { API_CONFIG } from "../config/api.config";

export function resolveWwwrootMenuIconUrl(item: WebMenuItem): string | null {
  const raw = (item.imageSrc || "").trim();
  if (!raw) return null;
  if (raw.startsWith("http://") || raw.startsWith("https://") || raw.startsWith("data:")) {
    return raw;
  }
  const base = (API_CONFIG.BASE_URL || "").replace(/\/+$/, "");
  if (raw.toLowerCase().startsWith("/menuicons/")) {
    return `${base}${raw}`;
  }
  const fileName = raw.split(/[\\/]/).pop()?.trim();
  if (!fileName) return null;
  return `${base}/MenuIcons/${encodeURIComponent(fileName)}`;
}

export function MenuIcon({
  item,
  icon,
  color,
  faClassName,
  imgClassName,
}: {
  item: WebMenuItem;
  icon: IconDefinition;
  color: string;
  faClassName: string;
  imgClassName: string;
}) {
  const wwwrootUrl = resolveWwwrootMenuIconUrl(item);
  const [wwwrootFailed, setWwwrootFailed] = useState(false);

  useEffect(() => {
    setWwwrootFailed(false);
  }, [wwwrootUrl]);

  if (wwwrootUrl && !wwwrootFailed) {
    return (
      <img
        src={wwwrootUrl}
        alt=""
        onError={() => setWwwrootFailed(true)}
        className={`${imgClassName} object-contain shrink-0`}
      />
    );
  }

  return <FontAwesomeIcon icon={icon} className={`${faClassName} ${color}`} />;
}

export function getMenuIconStyle(_label?: string): { icon: IconDefinition; color: string } {
  return { icon: faLayerGroup, color: "text-[#004c9e]" };
}

export function filterMenuTree(items: WebMenuItem[], query: string): WebMenuItem[] {
  if (!query) return items;
  return items
    .map((item) => {
      const selfMatches = item.menuText.toLowerCase().includes(query);
      const matchingChildren = item.children?.length ? filterMenuTree(item.children, query) : [];
      if (selfMatches || matchingChildren.length > 0) {
        return {
          ...item,
          children: selfMatches && matchingChildren.length === 0 ? item.children : matchingChildren,
        };
      }
      return null;
    })
    .filter((item): item is WebMenuItem => item !== null);
}
