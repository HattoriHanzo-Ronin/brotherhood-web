import SESSION_EXPIRED from "../config/auth/session-expired";
import type { ApiErrorResponse, ApiResponse } from "../types/api/api-response";
import type {
    LoginRequest,
    RestoreSessionOptions,
    SessionResponse,
    SessionUser,
    SessionVersion
} from "../types/auth/session";
import type { AuthDependencies } from "../types/auth/auth-dependencies";

/**
 * Web session manager
 *
 * @author HattoriHanzo-Ronin
 */
export default class AuthUtils {
    private readonly dependencies: AuthDependencies;
    private user: SessionUser | null = null;
    private generation = 0;
    private revision = 0;
    private loginRequest: Promise<ApiResponse<SessionResponse>> | null = null;
    private refreshRequest: Promise<ApiResponse<SessionResponse>> | null = null;
    private logoutRequest: Promise<ApiResponse<void>> | null = null;

    constructor(dependencies: AuthDependencies) {
        this.dependencies = dependencies;
    }

    /**
     * Identifies an expired or missing access cookie
     *
     * @param {number} [params.status] HTTP status
     * @param {string} params.code API error code
     * @param {string} params.message API error message
     * @param {ApiErrorDetail[]} [params.details] Field errors reported by the API
     * @returns {boolean} Whether to renew the access cookie
     */
    static requiresRefresh({ status, code }: ApiErrorResponse): boolean {
        return status === 401 && (code === "AUTHENTICATION_REQUIRED" || code === "INVALID_TOKEN");
    }

    /**
     * Starts a session
     *
     * @param {string} params.username Account username
     * @param {string} params.password Account password
     * @returns {Promise<ApiResponse<SessionResponse>>} Authenticated user
     */
    login(credentials: LoginRequest): Promise<ApiResponse<SessionResponse>> {
        if (!this.loginRequest) {
            this.loginRequest = this.startSession(credentials).finally(() => {
                this.loginRequest = null;
            });
        }

        return this.loginRequest;
    }

    /**
     * Restores the current session
     *
     * @param {SessionVersion} [params.version] Session version captured by the caller
     * @returns {Promise<ApiResponse<SessionResponse>>} Restored session or authentication failure
     */
    restoreSession({ version }: RestoreSessionOptions = {}): Promise<ApiResponse<SessionResponse>> {
        if (version && (this.logoutRequest || version.generation !== this.generation)) {
            return Promise.resolve(SESSION_EXPIRED);
        }

        if (version && version.revision !== this.revision) {
            return Promise.resolve(this.user ? { success: true, data: { user: this.user } } : SESSION_EXPIRED);
        }

        if (!this.refreshRequest) {
            this.refreshRequest = this.refresh().finally(() => {
                this.refreshRequest = null;
            });
        }

        return this.refreshRequest;
    }

    /**
     * Revokes the current session
     *
     * @returns {Promise<ApiResponse<void>>} Logout result
     */
    logout(): Promise<ApiResponse<void>> {
        if (!this.logoutRequest) {
            this.logoutRequest = this.endSession().finally(() => {
                this.logoutRequest = null;
            });
        }

        return this.logoutRequest;
    }

    /** Clears the session after the API deletes the signed-in account */
    async closeDeletedAccount(): Promise<void> {
        const { generation } = this;
        const result = await this.logout();
        if (!result.success && this.generation === generation) {
            this.clearSession();
        }
    }

    /**
     * Updates the username in the active session
     *
     * @param {string} params.id User identifier
     * @param {string} params.username Updated username
     */
    updateUsername({ id, username }: Pick<SessionUser, "id" | "username">): void {
        if (this.user?.id === id) {
            this.user = { ...this.user, username };
            this.dependencies.onUserChange(this.user);
        }
    }

    /**
     * Returns the current session version
     *
     * @returns {SessionVersion} Session generation and refresh revision
     */
    get version(): SessionVersion {
        const { generation, revision } = this;
        return { generation, revision };
    }

    /**
     * Returns whether the current account has a session
     *
     * @returns {boolean} Whether the session has an authenticated user
     */
    get hasSession(): boolean {
        return this.user !== null;
    }

    private async startSession(credentials: LoginRequest): Promise<ApiResponse<SessionResponse>> {
        await this.refreshRequest;
        await this.logoutRequest;
        const result = await this.dependencies.api.login(credentials);
        if (result.success) {
            this.generation++;
            this.setUser(result.data.user);
        }

        return result;
    }

    /** Renews the session while preserving a username update made during the request */
    private async refresh(): Promise<ApiResponse<SessionResponse>> {
        const previousUser = this.user;
        const result = await this.dependencies.api.refreshSession();
        if (result.success) {
            const { user } = result.data;
            const currentUser = this.user;
            const usernameChanged = currentUser?.id === user.id && previousUser?.username !== currentUser.username;
            this.setUser(usernameChanged ? { ...user, username: currentUser.username } : user);
            return result;
        }

        const { code, status, details } = result.error;
        const missingCookie = code === "VALIDATION_FAILED" && details?.some(({ field }) => field === "refreshToken");
        if (status === 401 || code === "REFRESH_TOKEN_USER_NOT_FOUND" || missingCookie) {
            this.clearSession();
            return SESSION_EXPIRED;
        }

        return result;
    }

    /** Retries logout after renewing an expired access cookie */
    private async endSession(): Promise<ApiResponse<void>> {
        await this.refreshRequest;
        const { api } = this.dependencies;
        let result = await api.logout();
        if (!result.success && AuthUtils.requiresRefresh(result.error)) {
            const renewed = await this.restoreSession();
            if (!renewed.success) {
                return AuthUtils.requiresRefresh(renewed.error) ? { success: true, data: undefined } : renewed;
            }

            result = await api.logout();
        }

        if (result.success) {
            this.clearSession();
        }

        return result;
    }

    private clearSession(): void {
        this.generation++;
        this.setUser(null);
    }

    private setUser(user: SessionUser | null): void {
        this.user = user;
        this.revision++;
        this.dependencies.onUserChange(user);
    }
}
