export interface PagedResult<T> {
    data: T[];
    totalCount: number;
    pageIndex: number;
    pageSize: number;
    totalPages: number;
}

export interface ApiResponse<T = any> {
    code: number;
    message: string;
    data: T | null;
    options?: { option: string; defaultValue: string }[] | null;
    error: { code: string; message: string } | null;
}

export interface ApiUpperCaseResponse<T = unknown> {
    Code: number;
    Message: string;
    Data: T | null;
    Error: { code: string; message: string } | null;
}

export interface CommonDeleteRequest {
    id: number;
    userMasterId: number;
    formId: number;
    deletedDeviceId: string;
}
