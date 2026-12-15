import config from "../../config/config";
import {AuthUtils} from "./auth-utils";
import {HttpResult} from "../types/httpResult.type";

export class HttpUtils {
    public static async request<T = unknown>(
        url: string,
        method: string = 'GET',
        useAuth: boolean = true,
        body: unknown = null
    ): Promise<HttpResult<T>> {
        const result: HttpResult<T> = {
            error: false,
            response: null
        }


        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
        };
        const params: RequestInit = {
            method,
            headers,
        };

        let token: string | null = null;
        if (useAuth) {
            token = AuthUtils.getAuthInfo(AuthUtils.accessTokenKey);
            if (token) {
            headers['x-auth-token'] = token;
            }
        }

        if (body) {
            params.body = JSON.stringify(body);
        }

        let response: Response | null = null;
        try {
            response = await fetch(config.host + url, params);
            result.response = await response.json() as T;
        } catch (e) {
            result.error = true;
            return result;
        }

        if (response.status < 200 || response.status >= 300) {
            result.error = true;
            if (useAuth && response.status >= 401) {
            // 1 - токена нет
                if (!token) {
                    location.hash = '/login';
                } else {
                    //2 - токен устарел/не валидный (надо обновить)
                    const updateTokenResult: boolean = await AuthUtils.updateRefreshToken();
                    if (updateTokenResult) {
                        // повторяем запрос с новым токеном:
                        return this.request(url, method, useAuth, body);
                    } else {
                        location.hash = '#/login';
                    }
                }
            }
        }

        return result;
    }
}