import { httpClient } from "../../api/httpClient";
import { API_ENDPOINTS } from "../config/api.config";
import type { SelectOption } from "../hooks/useDropdownOptions";

/**
 * Substitutes {pid_xxx} / {xxx} / {Amount} tokens in the formula with
 * the provided parameter values, then sends the final command text to the
 * backend which executes it and returns the first scalar result.
 *
 * @example
 *   executeFormulaQuery("EXEC ECSP_CalculateDiscountByAmount {Amount}", { Amount: 5000 })
 *   // → 250.00
 */
const inFlightFormulaRequests = new Map<string, Promise<string>>();

export async function executeFormulaQuery(
    formula: string,
    parameters: Record<string, number | string>
): Promise<string> {
    try {
        let commandText = formula;

        // Build a normalized case-insensitive map of parameter values
        const paramMap: Record<string, string> = {};
        Object.entries(parameters || {}).forEach(([k, v]) => {
            const lk = k.toLowerCase().trim();
            const valStr = v !== undefined && v !== null ? String(v).trim() : "";
            paramMap[lk] = valStr;
        });

        const replacedTokens: Array<{ Placeholder: string; "Param Value": string }> = [];
        const unreplacedTokens: string[] = [];

        // Substitute dynamic {parameter} tokens
        commandText = commandText.replace(/\{([a-zA-Z0-9_]+)\}/gi, (match, token) => {
            const lToken = token.toLowerCase();
            const val = paramMap[lToken];
            if (val !== undefined && val !== "") {
                replacedTokens.push({ Placeholder: match, "Param Value": val });
                return val;
            }
            unreplacedTokens.push(match);
            return match;
        });

        // 2. Substitute {xxx} tokens
        commandText = commandText.replace(/\{([a-zA-Z0-9_.]+)\}/g, (_match, token) => {
            const lToken = token.toLowerCase();
            const val = paramMap[lToken] ?? paramMap[lToken.replace(/^[a-z0-9]+_/, "")];
            if (val !== undefined && val !== "") return val;
            return "0";
        });

        // 2. Substitute standard {xxx} and [xxx] tokens
        commandText = commandText.replace(/[\{\[]\s*([a-zA-Z0-9_]+)\s*[\}\]]/g, (_match, token) => {
            const lToken = token.toLowerCase();
            const val = paramMap[lToken] ?? paramMap[lToken.replace(/^[a-z0-9]+_/, "")];
            if (val !== undefined && val !== "") return val;
            return "0";
        });

        // Deduplicate simultaneous in-flight queries with identical commandText
        if (inFlightFormulaRequests.has(commandText)) {
            return inFlightFormulaRequests.get(commandText)!;
        }

        const requestPromise = (async () => {
            try {
                const response = await httpClient.post<{ code: number; data: any; message: string }>(
                    API_ENDPOINTS.COMMON_EXECUTE_FORMULA,
                    { commandText }
                );
                if (response && response.code === 200) {
                    const resultVal = response.data !== null && response.data !== undefined ? String(response.data) : "";
                    return resultVal;
                }
                return "";
            } catch (err) {
                console.error("[executeFormulaQuery] Error:", err);
                return "";
            } finally {
                setTimeout(() => {
                    inFlightFormulaRequests.delete(commandText);
                }, 400);
            }
        })();

        inFlightFormulaRequests.set(commandText, requestPromise);
        return await requestPromise;
    } catch (err) {
        console.error("[executeFormulaQuery] Error:", err);
        return "";
    }
}

/**
 * Resolves parameter placeholders of the format `{ParameterName}` in a lookup query template.
 * Escapes string parameters with single quotes if they are not already quoted.
 */
export interface LookupQueryParams {
    searchString?: string;
    pageIndex?: number;
    pageSize?: number;
    formId?: number;
    refId?: number | string;
    selectedValues?: any;
    user?: any;
}

/**
 * Extracts standard context parameters (userMasterId, userRoleId, formId, companyMasterId, branchMasterId, divisionMasterId, clientId)
 * from passed parameters or fallback to localStorage user session.
 */
export function getCommonQueryParams(params?: LookupQueryParams) {
    let userObj: any = params?.user;
    if (!userObj && typeof window !== "undefined" && window.localStorage) {
        try {
            const rawUser = localStorage.getItem("ec_user");
            if (rawUser) {
                userObj = JSON.parse(rawUser);
            }
        } catch {
            // ignore
        }
    }

    const formId = Number(
        params?.formId ??
        params?.selectedValues?.formId ??
        params?.selectedValues?.FormId ??
        params?.selectedValues?.sourceFormId ??
        userObj?.formId ??
        userObj?.FormId ??
        0
    );
    const userMasterId = Number(
        params?.user?.userMasterId ??
        params?.user?.UserMasterId ??
        params?.selectedValues?.userMasterId ??
        params?.selectedValues?.UserMasterId ??
        userObj?.userMasterId ??
        userObj?.UserMasterId ??
        userObj?.userId ??
        0
    );
    const userRoleId = Number(
        params?.user?.userRoleId ??
        params?.user?.UserRoleId ??
        params?.selectedValues?.userRoleId ??
        params?.selectedValues?.UserRoleId ??
        userObj?.userRoleId ??
        userObj?.UserRoleId ??
        userObj?.roleId ??
        0
    );
    const companyMasterId = Number(
        params?.selectedValues?.companyMasterId ??
        params?.selectedValues?.CompanyMasterId ??
        params?.user?.companyMasterId ??
        userObj?.companyMasterId ??
        userObj?.CompanyMasterId ??
        userObj?.defaultCompanyMasterId ??
        0
    );
    const branchMasterId = Number(
        params?.selectedValues?.branchMasterId ??
        params?.selectedValues?.BranchMasterId ??
        params?.user?.branchMasterId ??
        userObj?.branchMasterId ??
        userObj?.BranchMasterId ??
        userObj?.defaultBranchMasterId ??
        0
    );
    const divisionMasterId = Number(
        params?.selectedValues?.divisionMasterId ??
        params?.selectedValues?.DivisionMasterId ??
        params?.user?.divisionMasterId ??
        userObj?.divisionMasterId ??
        userObj?.DivisionMasterId ??
        userObj?.defaultDivisionMasterId ??
        0
    );
    const clientId = Number(
        params?.selectedValues?.clientId ??
        params?.selectedValues?.ClientId ??
        params?.user?.clientId ??
        userObj?.clientId ??
        userObj?.ClientId ??
        1
    );

    return {
        formId,
        userMasterId,
        userRoleId,
        companyMasterId,
        branchMasterId,
        divisionMasterId,
        clientId,
        userObj,
    };
}

/**
 * Resolves parameter placeholders of the format `{ParameterName}` in a lookup query template.
 * Escapes string parameters with single quotes if they are not already quoted.
 */
export function resolveLookupQueryParameters(
    query: string,
    params: LookupQueryParams
): string {
    let commandText = query;
    const common = getCommonQueryParams(params);

    const escapeSql = (val: any): string => {
        if (val === null || val === undefined) return "";
        return String(val).replace(/'/g, "''");
    };

    const getValue = (key: string): any => {
        const lowerKey = key.toLowerCase();

        if (lowerKey === "searchstring") return params.searchString ?? "";
        if (lowerKey === "pageindex") return params.pageIndex ?? 1;
        if (lowerKey === "pagesize") return params.pageSize ?? 10;
        if (lowerKey === "formid") return common.formId;
        if (lowerKey === "refid") return params.refId ?? 0;
        if (lowerKey === "usermasterid" || lowerKey === "userid") return common.userMasterId;
        if (lowerKey === "userroleid" || lowerKey === "roleid") return common.userRoleId;
        if (lowerKey === "companymasterid" || lowerKey === "companyid") return common.companyMasterId;
        if (lowerKey === "branchmasterid" || lowerKey === "branchid") return common.branchMasterId;
        if (lowerKey === "divisionmasterid" || lowerKey === "divisionid") return common.divisionMasterId;
        if (lowerKey === "clientid") return common.clientId;

        if (params.selectedValues) {
            // Check direct matches first (case-insensitive)
            for (const k of Object.keys(params.selectedValues)) {
                if (k.toLowerCase() === lowerKey) {
                    const val = params.selectedValues[k];
                    if (val !== undefined && val !== null) return val;
                }
            }
            // Check default prefix
            const defaultLowerKey = `default${lowerKey}`;
            for (const k of Object.keys(params.selectedValues)) {
                if (k.toLowerCase() === defaultLowerKey) {
                    const val = params.selectedValues[k];
                    if (val !== undefined && val !== null) return val;
                }
            }
        }

        if (params.user) {
            for (const k of Object.keys(params.user)) {
                if (k.toLowerCase() === lowerKey) {
                    const val = params.user[k];
                    if (val !== undefined && val !== null) return val;
                }
            }
        }

        if (common.userObj) {
            for (const k of Object.keys(common.userObj)) {
                if (k.toLowerCase() === lowerKey) {
                    const val = common.userObj[k];
                    if (val !== undefined && val !== null) return val;
                }
            }
        }

        return null;
    };

    // Replace '{placeholderName}' or {placeholderName}
    commandText = commandText.replace(/'\{([^}]+)\}'|\{([^}]+)\}/g, (_match, p1, p2) => {
        const name = p1 || p2;
        const isQuoted = !!p1;
        const val = getValue(name);

        if (val === null || val === undefined) {
            return isQuoted ? "''" : "0";
        }

        const escaped = escapeSql(val);

        if (isQuoted) {
            return `'${escaped}'`;
        } else {
            const isNumeric = !isNaN(Number(val)) && String(val).trim() !== "";
            const isKnownString = name.toLowerCase() === "searchstring" || name.toLowerCase() === "refid";
            if (isNumeric && !isKnownString) {
                return String(val);
            } else {
                return `'${escaped}'`;
            }
        }
    });

    return commandText;
}

/**
 * Prepares and formats a lookup command text, automatically handling bare SPs,
 * placeholder substitutions, and appending common parameters (userMasterId, userRoleId, formId).
 */
export function prepareLookupCommandText(
    query: string,
    params?: LookupQueryParams
): string {
    let commandText = (query || "").trim();
    if (!commandText) return "";

    const lowerQuery = commandText.toLowerCase();
    const isBareSp = /^(?:EXEC(?:UTE)?\s+)?(?:\[?dbo\]?\.)?\[?([a-zA-Z0-9_]+)\]?\s*$/i.test(commandText);
    const common = getCommonQueryParams(params);
    const escapeSql = (val: any): string => (val === null || val === undefined ? "" : String(val).replace(/'/g, "''"));

    if (isBareSp && params) {
        const spMatch = commandText.match(/^(?:EXEC(?:UTE)?\s+)?(?:\[?dbo\]?\.)?\[?([a-zA-Z0-9_]+)\]?\s*$/i);
        const spName = spMatch ? spMatch[1] : commandText;
        const sStr = escapeSql(params.searchString ?? "");
        const pIdx = Number(params.pageIndex ?? 1);
        const pSize = Number(params.pageSize ?? 20);
        const rawRefId = params.refId !== undefined && params.refId !== null ? String(params.refId).trim() : "";

        let args = `@searchString = '${sStr}', @pageIndex = ${pIdx}, @pageSize = ${pSize}`;
        if (rawRefId.includes(",")) {
            args += `, @refId = 0, @refIds = '${escapeSql(rawRefId)}'`;
        } else {
            const numericId = Number(rawRefId);
            const rId = !isNaN(numericId) && numericId > 0 ? numericId : 0;
            args += `, @refId = ${rId}`;
        }

        args += `, @formId = ${common.formId}, @userMasterId = ${common.userMasterId}, @userRoleId = ${common.userRoleId}`;

        commandText = `EXEC [dbo].[${spName}] ${args}`;
    } else {
        if (
            commandText.length > 0 &&
            !lowerQuery.startsWith("select") &&
            !lowerQuery.startsWith("exec") &&
            !lowerQuery.startsWith("execute") &&
            !lowerQuery.startsWith("with")
        ) {
            commandText = "EXEC " + commandText;
        }

        if (params) {
            commandText = resolveLookupQueryParameters(commandText, params);
        }

        // If the query is calling a *Search stored procedure and common parameters are missing from the command text, automatically append them
        if (
            /\b(?:ECSP_[a-zA-Z0-9_]*Search)\b/i.test(commandText) &&
            !/\b(?:ECSP_ControlSettingLookupCodeSearch|ECSP_ControlSettingLookupSourceSearch|ECSP_DashboardFilterLookupSearch)\b/i.test(commandText)
        ) {
            const hasExistingParams = /@[a-zA-Z0-9_]+\s*=/i.test(commandText);
            const prefix = hasExistingParams ? ", " : " ";
            if (!/@userMasterId\s*=/i.test(commandText)) {
                commandText += `${prefix}@userMasterId = ${common.userMasterId}`;
            }
            if (!/@userRoleId\s*=/i.test(commandText)) {
                commandText += `, @userRoleId = ${common.userRoleId}`;
            }
            if (!/@formId\s*=/i.test(commandText) && common.formId) {
                commandText += `, @formId = ${common.formId}`;
            }
        }
    }

    if (commandText) {
        commandText = commandText.replace(/=\s*',/g, "= '',").replace(/=\s*'\s*$/, "= ''");
    }

    return commandText;
}

/**
 * Executes a lookup query (EXEC stored procedure) via the execute-lookup endpoint.
 *
 * The stored procedure must return rows with at minimum two columns:
 *   - `Lable` (or `Label`) — displayed text
 *   - `Value`              — stored value
 */
export async function executeLookupQuery(
    query: string,
    _placeholder = "Select",
    params?: LookupQueryParams
): Promise<SelectOption[]> {
    try {
        const commandText = prepareLookupCommandText(query, params);

        const response = await httpClient.post<{ code: number; data: any; message: string }>(
            API_ENDPOINTS.COMMON_EXECUTE_LOOKUP,
            { commandText }
        );

        if (response && response.code === 200 && response.data !== null && response.data !== undefined) {
            let rows: any[];
            if (typeof response.data === "string") {
                try {
                    rows = JSON.parse(response.data);
                } catch {
                    rows = [];
                }
            } else if (Array.isArray(response.data)) {
                rows = response.data;
            } else {
                rows = [];
            }

            if (!Array.isArray(rows)) {
                return [];
            }

            const opts: SelectOption[] = rows.map((row: any) => ({
                label: String(row.Lable ?? row.Label ?? row.label ?? row.lable ?? ""),
                value: String(row.Value ?? row.value ?? ""),
            }));

            return opts;
        }

        // console.warn("[executeLookupQuery] Non-200 or empty response:", response);
        return [];
    } catch (err) {
        console.error("[executeLookupQuery] Error:", err);
        return [];
    }
}

/**
 * Executes a query and returns the raw rows as an array of objects.
 */
export async function executeRawLookupQuery(
    query: string,
    params?: LookupQueryParams
): Promise<any[]> {
    try {
        const commandText = prepareLookupCommandText(query, params);

        const response = await httpClient.post<{ code: number; data: any; message: string }>(
            API_ENDPOINTS.COMMON_EXECUTE_FORMULA,
            { commandText }
        );

        if (response && response.code === 200 && response.data !== null && response.data !== undefined) {
            let rows: any[];
            if (typeof response.data === "string") {
                try {
                    rows = JSON.parse(response.data);
                } catch {
                    rows = [];
                }
            } else if (Array.isArray(response.data)) {
                rows = response.data;
            } else if (response.data && typeof response.data === "object") {
                if (Array.isArray((response.data as any).data)) {
                    rows = (response.data as any).data;
                } else if (Array.isArray((response.data as any).tables?.[0])) {
                    rows = (response.data as any).tables[0];
                } else if (Array.isArray((response.data as any).Table)) {
                    rows = (response.data as any).Table;
                } else {
                    const firstArr = Object.values(response.data).find(v => Array.isArray(v));
                    rows = Array.isArray(firstArr) ? firstArr : [response.data];
                }
            } else {
                rows = [];
            }
            return Array.isArray(rows) ? rows : [];
        }
        return [];
    } catch (err) {
        console.error("[executeRawLookupQuery] Error:", err);
        return [];
    }
}
