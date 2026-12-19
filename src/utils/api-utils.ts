import type { ApiErrorResponse, ApiResponse } from "../types/api/api-response";
import type { ChangePasswordRequest, LoginRequest, SessionResponse, SessionUser } from "../types/auth/session";
import type { ApiRequest, ApiRequestOptions, EmptyApiRequest } from "../types/api/api-request";
import type { SocketSession } from "../types/socket/socket-session";
import type { UpdateUsernameRequest } from "../types/users/user-record";

/**
 * Browser client for HTTP requests
 *
 * @author HattoriHanzo-Ronin
 */
export default class ApiUtils {
    private static readonly REQUEST_TIMEOUT_MS = 10000;

    private readonly send: typeof fetch;

    constructor(send: typeof fetch = globalThis.fetch.bind(globalThis)) {
        this.send = send;
    }

    /**
     * Starts a session
     *
     * @param {string} params.username Account username
     * @param {string} params.password Account password
     * @returns {Promise<ApiResponse<SessionResponse>>} Authenticated user
     */
    login(body: LoginRequest): Promise<ApiResponse<SessionResponse>> {
        return this.request({ path: "/auth", method: "POST", body });
    }

    /**
     * Renews the browser session
     *
     * @returns {Promise<ApiResponse<SessionResponse>>} Authenticated user
     */
    refreshSession(): Promise<ApiResponse<SessionResponse>> {
        return this.request({ path: "/auth/refresh", method: "POST" });
    }

    /**
     * Revokes the browser session
     *
     * @returns {Promise<ApiResponse<void>>} Logout result
     */
    logout(): Promise<ApiResponse<void>> {
        return this.request({ path: "/auth", method: "DELETE", empty: true });
    }

    /**
     * Updates the current account's username
     *
     * @param {string} params.id User identifier
     * @param {string} params.username New username
     * @returns {Promise<ApiResponse<Pick<SessionUser, "username">>>} Updated username
     */
    updateUsername(body: UpdateUsernameRequest): Promise<ApiResponse<Pick<SessionUser, "username">>> {
        return this.request({ path: "/users", method: "PATCH", body });
    }

    /**
     * Updates the current account's password
     *
     * @param {string} params.currentPassword Current password
     * @param {string} params.newPassword New password
     * @returns {Promise<ApiResponse<void>>} Password update result
     */
    updatePassword(body: ChangePasswordRequest): Promise<ApiResponse<void>> {
        return this.request({ path: "/users/password", method: "PATCH", body, empty: true });
    }

    /**
     * Creates a session for a same-origin WebSocket connection
     *
     * @returns {Promise<ApiResponse<SocketSession>>} Session identifier and expiry
     */
    createSocketSession(): Promise<ApiResponse<SocketSession>> {
        return this.request({ path: "/socket-sessions", method: "POST" });
    }

    /**
     * Extends a subscribed WebSocket session
     *
     * @param {string} params.id WebSocket session identifier
     * @returns {Promise<ApiResponse<SocketSession>>} Renewed session
     */
    refreshSocketSession({ id }: Pick<SocketSession, "id">): Promise<ApiResponse<SocketSession>> {
        return this.request({
            path: `/socket-sessions/${encodeURIComponent(id)}/refresh`,
            method: "POST"
        });
    }

    /** Normalizes HTTP and network results for JSON and empty responses */
    private request(params: EmptyApiRequest): Promise<ApiResponse<void>>;
    private request<T>(params: ApiRequest): Promise<ApiResponse<T>>;
    private async request<T>({
        path,
        method = "GET",
        body,
        empty = false
    }: ApiRequestOptions): Promise<ApiResponse<T | void>> {
        const requestHeaders = new Headers();
        if (body) {
            requestHeaders.set("Content-Type", "application/json");
        }

        const timeout = ApiUtils.REQUEST_TIMEOUT_MS;
        let response: Response;
        try {
            response = await this.send(path, {
                method,
                credentials: "same-origin",
                cache: "no-store",
                signal: AbortSignal.timeout(timeout),
                headers: requestHeaders,
                body: body && JSON.stringify(body)
            });
        } catch {
            return { success: false, error: { code: "NETWORK_ERROR", message: "No se pudo conectar con la API." } };
        }

        const { status, ok, headers } = response;
        const version = headers.get("Data-Version") ?? undefined;

        if (!ok) {
            const error: ApiErrorResponse = await response.json().catch(function fallback(): ApiErrorResponse {
                return { code: "HTTP_ERROR", message: "La API no pudo completar la solicitud." };
            });
            return { success: false, error: { ...error, status } };
        }

        if (empty) {
            return { success: true, data: undefined };
        }

        try {
            const data: T = await response.json();
            return {
                success: true,
                data,
                ...(version !== undefined && { version })
            };
        } catch {
            return {
                success: false,
                error: { code: "RESPONSE_READ_ERROR", message: "No se pudo leer la respuesta de la API.", status }
            };
        }
    }
}
