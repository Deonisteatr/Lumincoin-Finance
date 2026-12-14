import { HttpResult } from "../types/httpResult.type";
export declare class HttpUtils {
    static request<T = any>(url: string, method?: string, useAuth?: boolean, body?: any): Promise<HttpResult<T>>;
}
//# sourceMappingURL=http-utils.d.ts.map