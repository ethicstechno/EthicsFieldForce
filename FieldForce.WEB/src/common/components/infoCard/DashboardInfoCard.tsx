import { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faEnvelope,
  faPhone,
  faLocationDot,
  faExternalLinkAlt,
  faUserTie,
  faShieldAlt,
  faBarcode,
} from "@fortawesome/free-solid-svg-icons";
import { getDashboardWidgetData } from "../../../modules/dashboard/services/DashboardService";
import { useTheme } from "../../../contexts/ThemeContext";

// ─── Section 2: Types, Interfaces & Top-Level Constants/Helpers ──────────────
const safeUseTheme = () => {
  try {
    return useTheme();
  } catch {
    return { isDark: typeof document !== "undefined" && document.documentElement.classList.contains("dark") };
  }
};

export interface InfoDashboardProfileData {
  avatar?: string;
  name: string;
  designation?: string;
  company?: string;
  contactPerson?: string;
  email: string;
  phone: string;
  area: string;
  city: string;
  state: string;
  geoAddress: string;
  latitude: number | string;
  longitude: number | string;
  entityType?: string;
}

export interface InfoDashboardContactItem {
  contactMasterId?: number;
  contactName: string;
  designation?: string;
  department?: string;
  primaryPhone?: string;
  secondaryPhone?: string;
  primaryEmail?: string;
  whatsAppNo?: string;
  isPrimaryContact?: boolean;
}

export interface InfoDashboardAttribute {
  label: string;
  value: string | number;
}

const EXCLUDED_ROW_KEYS = new Set([
  "accountmasterid",
  "id",
  "leadid",
  "productid",
  "productmasterid",
  "contactmasterid",
  "referenceid",
  "partyaccountmasterid",
  "companyid",
  "clientid",
  "isdeleted",
  "createdby",
  "createddate",
  "modifiedby",
  "modifieddate",
  "avatar",
  "profilephoto",
  "customername",
  "accountname",
  "organizationname",
  "leadtitle",
  "leadname",
  "productname",
  "name",
  "company",
  "entitytype",
  "email",
  "primaryemail",
  "secondaryemail",
  "phone",
  "mobile",
  "primaryphone",
  "secondaryphone",
  "contactno",
  "latitude",
  "longitude",
  "geoaddresslatitude",
  "geoaddresslongitude",
  "geoaddress",
  "address",
  "addressline1",
  "addressline2",
]);

const FRIENDLY_LABEL_MAP: Record<string, string> = {
  gstinno: "GSTIN",
  gstin: "GSTIN",
  pannumber: "PAN No",
  pan: "PAN No",
  accountcode: "Account Code",
  documentno: "Document No",
  leadno: "Lead No",
  contactperson: "Contact Person",
  designation: "Designation",
  department: "Department",
  whatsappno: "WhatsApp",
  area: "Area",
  areaorlocality: "Area",
  city: "City",
  cityname: "City",
  state: "State",
  statename: "State",
  pincode: "Pin Code",
  modelnumber: "Model No",
  modelorpartno: "Model / Part No",
  stockunit: "Stock Unit",
  standardwarrantydays: "Warranty Days",
  policyname: "Policy Name",
  hsncode: "HSN Code",
  categoryname: "Category",
  productverticalname: "Vertical",
  productgroupname: "Group",
  serialno: "Serial No",
  productserialno: "Serial No",
  equipmentlocation: "Equipment Location",
  warrantyenddate: "Warranty End",
  warrantystartdate: "Warranty Start",
  status: "Status",
};

const PRODUCT_LABEL_MAP: Record<string, string> = {
  accountcode: "Product Code",
  productcode: "Product Code",
  contactperson: "Model No",
  modelnumber: "Model No",
  modelno: "Model No",
  modelorpartno: "Model / Part No",
  designation: "Stock Unit",
  stockunit: "Stock Unit",
  area: "Vertical",
  productvertical: "Vertical",
  productverticalname: "Vertical",
  city: "Category",
  category: "Category",
  categoryname: "Category",
  state: "Group",
  productgroup: "Group",
  productgroupname: "Group",
  pincode: "HSN Code",
  hsncode: "HSN Code",
  gstinno: "Model / Part No",
  gstin: "Model / Part No",
  pannumber: "Drawing No",
  pan: "Drawing No",
  designordrawingno: "Drawing No",
  designdrawingno: "Drawing No",
  standardwarranty: "Standard Warranty",
  standardwarrantydays: "Warranty Days",
  policyname: "Policy Name",
  serialno: "Serial No",
  productserialno: "Serial No",
  equipmentlocation: "Equipment Location",
  warrantyenddate: "Warranty End",
  warrantystartdate: "Warranty Start",
  status: "Status",
};

function formatColumnLabel(key: string, entityType?: string): string {
  const lower = key.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (entityType === "Product" && PRODUCT_LABEL_MAP[lower]) {
    return PRODUCT_LABEL_MAP[lower];
  }
  if (FRIENDLY_LABEL_MAP[lower]) {
    return FRIENDLY_LABEL_MAP[lower];
  }
  return key
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

export const DEFAULT_PROFILE_DATA: InfoDashboardProfileData = {
  avatar: "",
  name: "",
  designation: "",
  company: "",
  contactPerson: "",
  email: "",
  phone: "",
  area: "",
  city: "",
  state: "",
  geoAddress: "",
  latitude: "",
  longitude: "",
  entityType: "Account",
};

export interface InfoDashboardProfileSidebarProps {
  data?: Partial<InfoDashboardProfileData>;
  className?: string;
  componentId?: number;
  controlName?: string;
  formId?: number;
  filterParams?: any;
  title?: string;
  height?: number | string;
  isFilterEnabled?: boolean;
  resultStoreProcedure?: string;
  drilldownStoreProcedure?: string;
}

// ─── Section 3: Component Function + State & Hook Declarations ────────────────
export default function DashboardInfoCard({
  data,
  className = "",
  componentId,
  filterParams,
  title,
  resultStoreProcedure,
  drilldownStoreProcedure,
}: InfoDashboardProfileSidebarProps) {
  const themeContext = safeUseTheme();
  const isDark = themeContext?.isDark ?? (typeof document !== "undefined" && document.documentElement.classList.contains("dark"));

  const [liveProfile, setLiveProfile] = useState<Partial<InfoDashboardProfileData> | undefined>(data);
  const [contacts, setContacts] = useState<InfoDashboardContactItem[]>([]);
  const [attributes, setAttributes] = useState<InfoDashboardAttribute[]>(() => {
    const initAttrs: InfoDashboardAttribute[] = [];
    if (data?.area) initAttrs.push({ label: "Area", value: data.area });
    if (data?.city) initAttrs.push({ label: "City", value: data.city });
    if (data?.state) initAttrs.push({ label: "State", value: data.state });
    return initAttrs;
  });
  const [mapError, setMapError] = useState(false);
  const [loading, setLoading] = useState(false);

  // ─── Section 4: useEffect Hooks ─────────────────────────────────────────────
  useEffect(() => {
    if (!componentId) {
      setLiveProfile(data);
      const fallbackAttrs: InfoDashboardAttribute[] = [];
      if (data?.area) fallbackAttrs.push({ label: "Area", value: data.area });
      if (data?.city) fallbackAttrs.push({ label: "City", value: data.city });
      if (data?.state) fallbackAttrs.push({ label: "State", value: data.state });
      setAttributes(fallbackAttrs);
      return;
    }

    let isMounted = true;
    setLoading(true);

    // 1. Read URL Search Parameters
    const urlParams: Record<string, any> = {};
    const searchParams = new URLSearchParams(window.location.search);
    searchParams.forEach((val, key) => {
      if (!["f", "pn", "pd", "mode", "formId"].includes(key)) {
        urlParams[key] = val;
      }
    });

    // 2. Merge URL parameters with filterParams
    const mergedParams: Record<string, any> = { ...urlParams, ...filterParams };

    const isValidEntityId = (val: any): boolean => {
      if (val === undefined || val === null || val === "" || val === 0 || val === "0") return false;
      const s = String(val).trim().toLowerCase();
      return !["account", "lead", "product", "customer", "null", "undefined", "true", "false"].includes(s);
    };

    // Cleanse UI label keys that should never be sent as parameters
    ["Account Name", "Lead Title", "Product Name", "accountName", "AccountName", "customerName", "CustomerName"].forEach(k => delete mergedParams[k]);

    // 3. Resolve Entity ID (Product vs Lead vs Account)
    const priorityEntity = (
      mergedParams.primaryEntity ||
      mergedParams.PrimaryEntity ||
      mergedParams.entityType ||
      mergedParams.EntityType ||
      searchParams.get("primaryEntity") ||
      searchParams.get("entityType") ||
      ""
    ).toLowerCase().trim();

    const leadVal = [
      mergedParams.leadId,
      mergedParams.LeadId,
      mergedParams.leadMasterId,
      mergedParams.LeadMasterId,
      searchParams.get("leadId"),
      searchParams.get("LeadId"),
      searchParams.get("leadMasterId"),
    ].find(isValidEntityId);

    const prodVal = [
      mergedParams.productId,
      mergedParams.ProductId,
      mergedParams.productMasterId,
      mergedParams.ProductMasterId,
      searchParams.get("productId"),
      searchParams.get("ProductId"),
      searchParams.get("productMasterId"),
    ].find(isValidEntityId);

    const accVal = [
      mergedParams.accountMasterId,
      mergedParams.AccountMasterId,
      mergedParams.partyAccountMasterId,
      mergedParams.PartyAccountMasterId,
      mergedParams.accountId,
      mergedParams.AccountId,
      mergedParams.customerId,
      mergedParams.CustomerId,
      mergedParams.account,
      mergedParams.Account,
      searchParams.get("accountMasterId"),
      searchParams.get("AccountMasterId"),
      searchParams.get("partyAccountMasterId"),
      searchParams.get("PartyAccountMasterId"),
      searchParams.get("customerId"),
      searchParams.get("CustomerId"),
      searchParams.get("accountId"),
      searchParams.get("AccountId"),
    ].find(isValidEntityId);

    const rawId = [
      mergedParams.id,
      mergedParams.Id,
      searchParams.get("id"),
      searchParams.get("Id"),
    ].find(isValidEntityId);

    const isProd = priorityEntity === "product" || (Boolean(prodVal && !leadVal && !accVal) && priorityEntity !== "account" && priorityEntity !== "lead");
    const isLead = !isProd && (priorityEntity === "lead" || (Boolean(leadVal && !accVal) && priorityEntity !== "account"));

    if (isProd) {
      const id = prodVal || rawId;
      if (id) {
        mergedParams.productId = id;
        mergedParams.productMasterId = id;
        mergedParams.id = id;
      }
      if (isValidEntityId(accVal)) {
        mergedParams.accountMasterId = accVal;
        mergedParams.partyAccountMasterId = accVal;
      }
    } else if (isLead) {
      const id = leadVal || rawId;
      if (id) {
        mergedParams.leadId = id;
        mergedParams.id = id;
      }
    } else {
      const id = accVal || rawId;
      if (id) {
        mergedParams.accountMasterId = id;
        mergedParams.partyAccountMasterId = id;
        mergedParams.id = id;
      }
    }

    // 4. Build clean filter criteria
    const criteriaParts: string[] = typeof mergedParams.filterCriteria === "string" && mergedParams.filterCriteria.trim() !== ""
      ? mergedParams.filterCriteria
        .split(",")
        .map((p: string) => p.trim())
        .filter((p: string) => p && !p.toLowerCase().includes("name="))
      : [];

    if (isProd && mergedParams.productId) {
      if (!criteriaParts.some((p) => p.toLowerCase().startsWith("productid="))) {
        criteriaParts.push(`ProductId=${mergedParams.productId}`);
      }
    } else if (isLead && mergedParams.leadId) {
      if (!criteriaParts.some((p) => p.toLowerCase().startsWith("leadid="))) {
        criteriaParts.push(`LeadId=${mergedParams.leadId}`);
      }
    } else if (mergedParams.accountMasterId) {
      if (!criteriaParts.some((p) => p.toLowerCase().startsWith("accountmasterid="))) {
        criteriaParts.push(`AccountMasterId=${mergedParams.accountMasterId}`);
      }
      if (!criteriaParts.some((p) => p.toLowerCase().startsWith("partyaccountmasterid="))) {
        criteriaParts.push(`PartyAccountMasterId=${mergedParams.accountMasterId}`);
      }
    }

    const finalCriteriaStr = criteriaParts.join(",");
    mergedParams.filterCriteria = finalCriteriaStr;
    mergedParams.otherCriteria = finalCriteriaStr;
    mergedParams.drilldownCritarea = finalCriteriaStr;

    const spToCall = resultStoreProcedure || drilldownStoreProcedure;
    getDashboardWidgetData(componentId, mergedParams, spToCall)
      .then((res: any) => {
        if (!isMounted) return;
        if (res && res.code === 200 && res.data) {
          let raw = res.data;
          if (typeof raw === "string") {
            try {
              raw = JSON.parse(raw);
            } catch {
              // ignore
            }
          }

          let allTables: any[][] = [];
          if (Array.isArray(raw)) {
            allTables = [raw];
          } else if (raw?.tables && Array.isArray(raw.tables)) {
            allTables = raw.tables;
          } else if (raw?.Tables && Array.isArray(raw.Tables)) {
            allTables = raw.Tables;
          } else if (raw && typeof raw === "object") {
            // Sort keys so "table" comes first, then "table1", "table2", etc.
            const sortedKeys = Object.keys(raw).sort((a, b) => {
              const aNum = parseInt(a.replace(/\D/g, "")) || 0;
              const bNum = parseInt(b.replace(/\D/g, "")) || 0;
              return aNum - bNum;
            });
            sortedKeys.forEach((k) => {
              if (Array.isArray(raw[k])) {
                allTables.push(raw[k]);
              }
            });
          }

          // Fallbacks to named keys if allTables did not resolve
          const mainRows: any[] =
            allTables[0] && Array.isArray(allTables[0]) && allTables[0].length > 0
              ? allTables[0]
              : raw?.table || raw?.Table || raw?.table0 || raw?.Table0 || [];

          const contactRows: any[] =
            allTables[1] && Array.isArray(allTables[1])
              ? allTables[1]
              : raw?.table1 || raw?.Table1 || [];

          const addressRows: any[] =
            allTables[2] && Array.isArray(allTables[2])
              ? allTables[2]
              : raw?.table2 || raw?.Table2 || [];

          const mainRow = mainRows.length > 0 ? mainRows[0] : null;
          const addrRow = addressRows.length > 0 ? addressRows[0] : null;
          const primaryContact =
            contactRows.find((c: any) => c.isPrimaryContact || c.IsPrimaryContact) ||
            (contactRows.length > 0 ? contactRows[0] : null);

          // Table 0: Main Profile Record (Account/Lead header)
          if (mainRow) {
            const row = mainRow;
            const getVal = (...keys: string[]) => {
              for (const k of keys) {
                const v = row[k] ?? primaryContact?.[k] ?? addrRow?.[k];
                if (v !== undefined && v !== null && String(v).trim() !== "") return String(v).trim();
              }
              return "";
            };

            const entityType =
              row.EntityType ||
              row.entityType ||
              (row.ProductMasterId || isProd
                ? "Product"
                : row.LeadId || isLead
                  ? "Lead"
                  : "Account");

            setLiveProfile({
              name: getVal("CustomerName", "customerName", "AccountName", "accountName", "LeadTitle", "leadTitle", "OrganizationName", "ProductName", "Name", "name"),
              contactPerson: getVal("ContactPerson", "contactPerson", "contactName", "ContactName"),
              designation: getVal("Designation", "designation"),
              company: getVal("Company", "company", "AccountName", "accountName"),
              email: getVal("Email", "email", "PrimaryEmail", "primaryEmail", "EmailId", "emailId"),
              phone: getVal("Phone", "phone", "Mobile", "mobile", "PrimaryPhone", "primaryPhone", "ContactNo"),
              geoAddress: getVal("GeoAddress", "geoAddress"),
              latitude: row.Latitude ?? row.latitude ?? addrRow?.latitude ?? addrRow?.Latitude ?? "",
              longitude: row.Longitude ?? row.longitude ?? addrRow?.longitude ?? addrRow?.Longitude ?? "",
              avatar: getVal("Avatar", "avatar", "ProfilePhoto", "profilePhoto"),
              entityType,
            });

            // Extract dynamic attributes (Label & Value pairs):
            const dynamicAttributes: InfoDashboardAttribute[] = [];
            const seenLabels = new Set<string>();

            // 1. Check allTables for any table that has "Label" (or "label") and "Value" (or "value") columns
            for (const tbl of allTables) {
              if (Array.isArray(tbl) && tbl.length > 0) {
                const first = tbl[0];
                if (first && typeof first === "object") {
                  const labelKey = Object.keys(first).find(
                    (k) =>
                      k.toLowerCase() === "label" ||
                      k.toLowerCase() === "key" ||
                      k.toLowerCase() === "title" ||
                      k.toLowerCase() === "attributename"
                  );
                  const valueKey = Object.keys(first).find(
                    (k) =>
                      k.toLowerCase() === "value" ||
                      k.toLowerCase() === "val" ||
                      k.toLowerCase() === "attributevalue"
                  );

                  if (labelKey && valueKey) {
                    tbl.forEach((item: any) => {
                      const lbl = item[labelKey];
                      const val = item[valueKey];
                      if (
                        lbl !== undefined &&
                        lbl !== null &&
                        String(lbl).trim() !== "" &&
                        val !== undefined &&
                        val !== null &&
                        String(val).trim() !== ""
                      ) {
                        const trimmedLbl = String(lbl).trim();
                        const lowerLbl = trimmedLbl.toLowerCase();
                        if (!seenLabels.has(lowerLbl)) {
                          seenLabels.add(lowerLbl);
                          dynamicAttributes.push({
                            label: trimmedLbl,
                            value: String(val).trim(),
                          });
                        }
                      }
                    });
                  }
                }
              }
            }

            // 2. Also extract from mainRows[0] any column not already in seenLabels and not in EXCLUDED_ROW_KEYS
            Object.keys(row).forEach((k) => {
              const lowerKey = k.toLowerCase().replace(/[^a-z0-9]/g, "");
              if (!EXCLUDED_ROW_KEYS.has(lowerKey)) {
                const val = row[k];
                if (
                  val !== undefined &&
                  val !== null &&
                  typeof val !== "object" &&
                  String(val).trim() !== "" &&
                  String(val).trim() !== "0"
                ) {
                  const label = formatColumnLabel(k, entityType);
                  const lowerLbl = label.toLowerCase();
                  if (!seenLabels.has(lowerLbl)) {
                    seenLabels.add(lowerLbl);
                    dynamicAttributes.push({
                      label,
                      value: String(val).trim(),
                    });
                  }
                }
              }
            });

            setAttributes(dynamicAttributes);
          } else {
            setLiveProfile(undefined);
            setContacts([]);
            setAttributes([]);
          }

          // Table 1: Contacts List
          if (contactRows.length > 0) {
            const rawProdName = (
              mainRow?.ProductName ||
              mainRow?.CustomerName ||
              mainRow?.AccountName ||
              ""
            )
              .trim()
              .toLowerCase();
            const pCode = (mainRow?.ProductCode || mainRow?.AccountCode || "")
              .trim()
              .toLowerCase();

            const parsedContacts = contactRows
              .filter((c: any) => {
                if (isProd || mainRow?.EntityType === "Product") {
                  const cName = (c.ContactName || c.contactName || "")
                    .trim()
                    .toLowerCase();
                  // If contact name is identical to product name, it's a dummy fallback row from SP!
                  if (cName && (cName === rawProdName || cName === "product" || cName === "customer unit")) {
                    return false;
                  }
                  // If primary phone equals product code, it's not a real phone number
                  const cPhone = (c.PrimaryPhone || c.primaryPhone || c.Phone || c.phone || "")
                    .trim()
                    .toLowerCase();
                  if (pCode && cPhone === pCode) {
                    return false;
                  }
                }
                return true;
              })
              .map((c: any) => ({
                contactMasterId:
                  c.ContactMasterId ||
                  c.contactMasterId ||
                  c.LeadContactId ||
                  c.leadContactId ||
                  c.WarrantyRegistrationId ||
                  c.warrantyRegistrationId,
                contactName: c.ContactName || c.contactName || "",
                designation: c.Designation || c.designation || "",
                department: c.Department || c.department || "",
                primaryPhone:
                  c.PrimaryPhone ||
                  c.primaryPhone ||
                  c.Phone ||
                  c.phone ||
                  "",
                secondaryPhone:
                  c.SecondaryPhone ||
                  c.secondaryPhone ||
                  "",
                primaryEmail:
                  c.PrimaryEmail ||
                  c.primaryEmail ||
                  c.Email ||
                  c.email ||
                  "",
                whatsAppNo: c.WhatsAppNo || c.whatsAppNo || "",
                isPrimaryContact: !!(c.IsPrimaryContact ?? c.isPrimaryContact),
              }));

            setContacts(parsedContacts);
          }
        }
      })
      .catch((err: any) => {
        console.warn("[InfoDashboardProfileSidebar] Live data fetch error:", err);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [componentId, filterParams, data]);

  // ─── Section 5: Handler Functions & Data Preparation ────────────────────────
  const profile: InfoDashboardProfileData = {
    ...DEFAULT_PROFILE_DATA,
    ...data,
    ...liveProfile,
  };

  const rawLat = typeof profile.latitude === "string" ? parseFloat(profile.latitude) : profile.latitude;
  const rawLng = typeof profile.longitude === "string" ? parseFloat(profile.longitude) : profile.longitude;
  let lat = !isNaN(rawLat) && rawLat !== 0 ? rawLat : 0;
  let lng = !isNaN(rawLng) && rawLng !== 0 ? rawLng : 0;

  // Protect against swapped coordinates (in India: Lat is ~8-37, Lng is ~68-97)
  if (lat > 50 && lng < 40) {
    const temp = lat;
    lat = lng;
    lng = temp;
  }

  const hasGeoAddress = Boolean(
    profile.geoAddress &&
    String(profile.geoAddress).trim() !== "" &&
    String(profile.geoAddress).trim().toLowerCase() !== "null" &&
    String(profile.geoAddress).trim().toLowerCase() !== "undefined"
  );
  const hasCoordinates = Boolean(hasGeoAddress && lat !== 0 && lng !== 0);
  const mapQuery = hasCoordinates
    ? `${lat},${lng}`
    : hasGeoAddress
      ? encodeURIComponent(String(profile.geoAddress).trim())
      : "";

  const googleMapsUrl = mapQuery ? `https://www.google.com/maps/search/?api=1&query=${mapQuery}` : "";

  const avatarSrc = profile.avatar
    ? profile.avatar
    : profile.name
      ? `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.name)}&background=0D8ABC&color=fff`
      : "";

  // ─── Section 6: Dynamic Layout & JSX Return ─────────────────────────────────
  return (
    <div
      className={`bg-white dark:bg-[#111827] rounded-3xl p-5 border border-slate-200/80 dark:border-slate-800/80 shadow-xs flex flex-col gap-4 text-slate-700 dark:text-slate-200 w-full h-full transition-colors ${className}`}
    >
      {/* Title */}
      <div className="pb-2 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
        <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100 tracking-tight">
          {profile.entityType && (title === "Account Info" || !title)
            ? `${profile.entityType} Info`
            : (title || "Account Info")}
        </h3>
        {loading && (
          <span className="text-[10px] text-slate-400 dark:text-slate-500 animate-pulse">Loading...</span>
        )}
      </div>

      {/* Loading Skeleton */}
      {loading && !profile.name && (
        <div className="flex-1 flex flex-col gap-3 animate-pulse py-2">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-slate-200 dark:bg-slate-800" />
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-3/4" />
              <div className="h-3 bg-slate-100 dark:bg-slate-800/60 rounded w-1/2" />
            </div>
          </div>
          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="h-3 bg-slate-100 dark:bg-slate-800/60 rounded w-2/3" />
            <div className="h-3 bg-slate-100 dark:bg-slate-800/60 rounded w-1/2" />
          </div>
          <div className="h-36 bg-slate-100 dark:bg-slate-800/60 rounded-2xl mt-2" />
        </div>
      )}

      {/* Empty State */}
      {!loading && !profile.name && (
        <div className="flex-1 py-8 flex flex-col items-center justify-center text-center text-slate-400 dark:text-slate-500 gap-2">
          <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800/80 flex items-center justify-center text-slate-400 dark:text-slate-500 text-lg">
            <FontAwesomeIcon icon={faUserTie} />
          </div>
          <p className="text-xs font-medium text-slate-600 dark:text-slate-300">No Profile Data Found</p>
          <span className="text-[11px] text-slate-400 dark:text-slate-500 max-w-[220px]">
            Please pass a valid Account, Lead, or Product ID to view details.
          </span>
        </div>
      )}

      {/* Profile Content */}
      {profile.name && (
        <>
          {/* 1. Header: Avatar + Name + Designation */}
          <div className="flex items-center gap-3">
            {avatarSrc && (
              <img
                src={avatarSrc}
                alt={profile.name}
                className="w-12 h-12 rounded-full object-cover ring-2 ring-slate-100 dark:ring-slate-800 shadow-xs shrink-0"
              />
            )}
            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white truncate tracking-tight">
                {profile.name}
              </h2>
              {(profile.designation || profile.contactPerson || (profile.company && profile.company !== profile.name)) && (
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate font-medium">
                  {profile.entityType === "Product"
                    ? profile.contactPerson && profile.contactPerson !== "Standard Model"
                      ? `Model: ${profile.contactPerson}`
                      : profile.company && profile.company !== "Product"
                        ? profile.company
                        : ""
                    : profile.designation
                      ? profile.designation
                      : profile.contactPerson
                        ? `Contact: ${profile.contactPerson}`
                        : profile.company}
                </p>
              )}
            </div>
          </div>

          {/* 2. Contact & Product Spec Badges */}
          {(profile.email || profile.phone) && (
            <div className="flex flex-col gap-1.5 pt-1 border-t border-slate-100 dark:border-slate-800/80">
              {profile.email && (
                profile.entityType === "Product" || !profile.email.includes("@") ? (
                  <div className="inline-flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300">
                    <span className="w-6 h-6 rounded-full bg-cyan-50 dark:bg-cyan-950/60 text-cyan-600 dark:text-cyan-400 border border-transparent dark:border-cyan-800/40 flex items-center justify-center text-[11px] shrink-0" title="Warranty / Policy">
                      <FontAwesomeIcon icon={faShieldAlt} />
                    </span>
                    <span className="truncate font-medium">{profile.email}</span>
                  </div>
                ) : (
                  <a
                    href={`mailto:${profile.email}`}
                    className="inline-flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300 hover:text-primary dark:hover:text-cyan-400 transition-colors group"
                  >
                    <span className="w-6 h-6 rounded-full bg-cyan-50 dark:bg-cyan-950/60 text-cyan-600 dark:text-cyan-400 border border-transparent dark:border-cyan-800/40 flex items-center justify-center text-[11px] group-hover:bg-cyan-100 dark:group-hover:bg-cyan-900/60 transition-colors shrink-0">
                      <FontAwesomeIcon icon={faEnvelope} />
                    </span>
                    <span className="truncate underline-offset-2 hover:underline">
                      {profile.email}
                    </span>
                  </a>
                )
              )}

              {profile.phone && (
                profile.entityType === "Product" || !/^[+0-9\s\-()]{7,}$/.test(profile.phone) ? (
                  <div className="inline-flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300">
                    <span className="w-6 h-6 rounded-full bg-cyan-50 dark:bg-cyan-950/60 text-cyan-600 dark:text-cyan-400 border border-transparent dark:border-cyan-800/40 flex items-center justify-center text-[11px] shrink-0" title="Serial Number">
                      <FontAwesomeIcon icon={faBarcode} />
                    </span>
                    <span className="truncate font-medium">{profile.phone}</span>
                  </div>
                ) : (
                  <a
                    href={`tel:${profile.phone}`}
                    className="inline-flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300 hover:text-primary dark:hover:text-cyan-400 transition-colors group"
                  >
                    <span className="w-6 h-6 rounded-full bg-cyan-50 dark:bg-cyan-950/60 text-cyan-600 dark:text-cyan-400 border border-transparent dark:border-cyan-800/40 flex items-center justify-center text-[11px] group-hover:bg-cyan-100 dark:group-hover:bg-cyan-900/60 transition-colors shrink-0">
                      <FontAwesomeIcon icon={faPhone} />
                    </span>
                    <span className="truncate font-medium">{profile.phone}</span>
                  </a>
                )
              )}
            </div>
          )}

          {/* 3. Dynamic Attributes / Details (Grid of Label & Value) */}
          {attributes.length > 0 && (
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/80 text-xs">
              {attributes.map((attr, idx) => {
                const isLong = String(attr.value).length > 25;
                return (
                  <div
                    key={idx}
                    className={`flex flex-col bg-slate-50 dark:bg-[#182235] hover:bg-slate-100/80 dark:hover:bg-[#1e2a42] transition-colors rounded-xl px-2.5 py-1.5 border border-slate-200/60 dark:border-slate-800/90 shadow-2xs ${
                      isLong ? "col-span-2" : "col-span-1"
                    }`}
                  >
                    <span className="text-[10.5px] font-medium text-slate-400 dark:text-slate-400 tracking-tight truncate">
                      {attr.label}
                    </span>
                    <span
                      className="font-bold text-slate-800 dark:text-slate-100 text-[11.5px] truncate mt-0.5"
                      title={String(attr.value)}
                    >
                      {attr.value}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {/* 4. Geo Address & Map (Only show if geoAddress is available) */}
          {hasGeoAddress && (
            <div className="flex flex-col gap-2 pt-1 border-t border-slate-100 dark:border-slate-800/80">
              <div className="text-xs">
                <span className="text-slate-400 dark:text-slate-400 font-medium block mb-1">Geo Address</span>
                <p className="font-semibold text-slate-800 dark:text-slate-100 leading-relaxed text-[11.5px]">
                  {profile.geoAddress}
                </p>
              </div>

              {/* Map Box with pin & coordinates */}
              {(mapQuery || hasCoordinates) && (
                <div className="flex flex-col gap-2 pt-1">
                  <div className="relative w-full h-44 rounded-2xl overflow-hidden border border-slate-200/80 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 group shadow-xs">
                    {!mapError && mapQuery ? (
                      <iframe
                        title="Location Map"
                        width="100%"
                        height="100%"
                        className={`w-full h-full border-0 pointer-events-auto transition-all ${
                          isDark ? "invert-[90%] hue-rotate-180 contrast-[90%]" : ""
                        }`}
                        loading="lazy"
                        src={`https://maps.google.com/maps?q=${mapQuery}&z=14&output=embed`}
                        onError={() => setMapError(true)}
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-slate-100 dark:bg-slate-900 text-slate-400 dark:text-slate-500 gap-1 p-2 text-center">
                        <FontAwesomeIcon icon={faLocationDot} className="text-rose-500 text-2xl animate-bounce" />
                        <span className="text-[11px] font-medium">Map Preview</span>
                      </div>
                    )}

                    {googleMapsUrl && (
                      <a
                        href={googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="absolute top-2 right-2 px-2 py-1 bg-white/90 hover:bg-white dark:bg-slate-900/90 dark:hover:bg-slate-900 text-[10px] font-bold text-slate-700 dark:text-slate-200 rounded-lg shadow-xs border border-slate-200/60 dark:border-slate-700/80 backdrop-blur-xs flex items-center gap-1 transition-all"
                        title="Open in Google Maps"
                      >
                        <span>Open Map</span>
                        <FontAwesomeIcon icon={faExternalLinkAlt} className="text-[9px]" />
                      </a>
                    )}
                  </div>

                  {/* Longitude & Latitude display */}
                  {hasCoordinates && (
                    <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                      <div className="flex flex-col bg-slate-50 dark:bg-[#182235] rounded-xl px-2.5 py-1.5 border border-slate-200/60 dark:border-slate-800/90 shadow-2xs">
                        <span className="text-[10.5px] text-slate-400 dark:text-slate-400 font-medium block">
                          Longitude
                        </span>
                        <span className="font-bold text-slate-800 dark:text-slate-100 tracking-tight text-[11.5px] mt-0.5">
                          {lng}
                        </span>
                      </div>
                      <div className="flex flex-col bg-slate-50 dark:bg-[#182235] rounded-xl px-2.5 py-1.5 border border-slate-200/60 dark:border-slate-800/90 shadow-2xs">
                        <span className="text-[10.5px] text-slate-400 dark:text-slate-400 font-medium block">
                          Latitude
                        </span>
                        <span className="font-bold text-slate-800 dark:text-slate-100 tracking-tight text-[11.5px] mt-0.5">
                          {lat}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 6. Contacts List (if available from SP) */}
          {contacts.length > 0 && (
            <div className="flex flex-col gap-2 pt-3 border-t border-slate-100 dark:border-slate-800/80">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                  <FontAwesomeIcon icon={faUserTie} className="text-slate-400 dark:text-slate-500 text-[11px]" />
                  {profile.entityType === "Product"
                    ? `Registered Units / Customers (${contacts.length})`
                    : `Contacts (${contacts.length})`}
                </span>
              </div>
              <div className="flex flex-col gap-2 max-h-48 overflow-y-auto pr-1 divide-y divide-slate-100 dark:divide-slate-800">
                {contacts.map((c, idx) => (
                  <div key={idx} className="pt-2 first:pt-0 flex flex-col gap-1 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-900 dark:text-white truncate">
                        {c.contactName}
                      </span>
                      {c.isPrimaryContact && (
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/40 shrink-0">
                          Primary
                        </span>
                      )}
                    </div>
                    {c.designation && (
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {c.designation} {c.department ? `• ${c.department}` : ""}
                      </span>
                    )}
                    <div className="flex items-center gap-3 text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                      {c.primaryPhone && (
                        <a href={`tel:${c.primaryPhone}`} className="hover:text-primary dark:hover:text-cyan-400 flex items-center gap-1 truncate">
                          <FontAwesomeIcon icon={faPhone} className="text-[9px] text-cyan-600 dark:text-cyan-400" />
                          <span>{c.primaryPhone}</span>
                        </a>
                      )}
                      {c.primaryEmail && (
                        <a href={`mailto:${c.primaryEmail}`} className="hover:text-primary dark:hover:text-cyan-400 flex items-center gap-1 truncate">
                          <FontAwesomeIcon icon={faEnvelope} className="text-[9px] text-cyan-600 dark:text-cyan-400" />
                          <span className="truncate">{c.primaryEmail}</span>
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
