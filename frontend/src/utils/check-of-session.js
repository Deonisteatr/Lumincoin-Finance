import {AuthUtils} from "./auth-utils.js";

export class CheckOfSession {
    static async check(redirect = true) {
        let accessToken = AuthUtils.getAuthInfo(AuthUtils.accessTokenKey);

        if (!accessToken) {
            // пробуем обновить
            const refreshed = await AuthUtils.updateRefreshToken();
            if (!refreshed) {
                if (redirect) {
                    AuthUtils.removeAuthInfo();
                    window.location.hash = '#/login';
                }
                return false;
            }
            accessToken = AuthUtils.getAuthInfo(AuthUtils.accessTokenKey);
        }
        return !!accessToken;
    }
}