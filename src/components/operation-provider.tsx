import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { PropsWithChildren } from "react";
import { useNavigate } from "react-router";
import SESSION_EXPIRED from "../config/auth/session-expired";
import USER_ROLE from "../config/auth/user-role";
import NAVIGATION_ROUTES from "../config/navigation/navigation-routes";
import SOCKET_ENTITY from "../config/socket/socket-entity";
import type { ApiResponse } from "../types/api/api-response";
import type { SessionUser, SessionVersion } from "../types/auth/session";
import type { ApiOperation, OperationContext } from "../types/operation/operation-context";
import type { SocketSubscription } from "../types/socket/socket-session";
import ApiUtils from "../utils/api-utils";
import AuthUtils from "../utils/auth-utils";

const OPERATION_CONTEXT = createContext<OperationContext | null>(null);

export function useOperationContext(): OperationContext {
    const context = useContext(OPERATION_CONTEXT);
    if (!context) {
        throw new Error("Missing operation provider");
    }

    return context;
}

export default function OperationProvider(props: PropsWithChildren) {
    const { admin, cvz } = USER_ROLE;
    const [user, setUser] = useState<SessionUser | null>(null);
    const [isRestoringSession, setRestoringSession] = useState<boolean>(true);
    const [administrationUserId, setAdministrationUserId] = useState<string | null>(null);
    const [api] = useState<ApiUtils>(() => new ApiUtils());
    const [authManager] = useState<AuthUtils>(function createAuthUtils() {
        return new AuthUtils({
            api,
            onUserChange: (updatedUser) => {
                setUser(updatedUser);
                if (!updatedUser?.roles.includes(admin)) {
                    setAdministrationUserId(null);
                }
            }
        });
    });
    const navigate = useNavigate();
    const navigation = useRef(navigate);

    useEffect(() => {
        navigation.current = navigate;
    }, [navigate]);

    const renewAuth = useCallback(
        async function renew(version: SessionVersion) {
            const restored = await authManager.restoreSession({ version });
            if (!restored.success && !authManager.hasSession && AuthUtils.requiresRefresh(restored.error)) {
                void navigation.current(NAVIGATION_ROUTES.LOGIN.path, { replace: true });
            }

            return restored;
        },
        [authManager]
    );

    const executeApiRequest = useCallback(
        async function execute<T>(request: ApiOperation<T>): Promise<ApiResponse<T>> {
            const version = authManager.version;
            const result = await request(api);
            if (version.generation !== authManager.version.generation) {
                return SESSION_EXPIRED;
            }

            if (result.success || !AuthUtils.requiresRefresh(result.error)) {
                return result;
            }

            const restored = await renewAuth(version);
            if (restored.success) {
                const retry = await request(api);
                return version.generation === authManager.version.generation ? retry : SESSION_EXPIRED;
            }

            return restored;
        },
        [api, authManager, renewAuth]
    );

    useEffect(() => {
        let active = true;
        void authManager.restoreSession().then(() => {
            if (active) {
                setRestoringSession(false);
            }
        });

        return () => {
            active = false;
        };
    }, [authManager]);

    const subscribeToSocket = useCallback(
        (subscription: SocketSubscription) => api.subscribeToSocket(subscription),
        [api]
    );
    const userId = user?.id;
    const hasAdminRole = user?.roles.includes(admin) ?? false;
    const hasCvzRole = user?.roles.includes(cvz) ?? false;
    const authRevision = authManager.version.revision;

    useEffect(() => {
        if (isRestoringSession || !userId || !hasAdminRole) {
            return undefined;
        }

        const { users, gifts } = SOCKET_ENTITY;
        return api.startSocket({
            entities: hasCvzRole ? [users, gifts] : [users],
            dependencies: { executeApiRequest, getSessionVersion: () => authManager.version, renewAuth }
        });
    }, [api, authManager, executeApiRequest, renewAuth, isRestoringSession, userId, hasAdminRole, hasCvzRole]);

    useEffect(() => {
        api.syncSocketAuth();
    }, [api, authRevision]);

    const adminId = hasAdminRole ? userId : undefined;

    function setAdministrationMode(enabled: boolean) {
        setAdministrationUserId(enabled ? (adminId ?? null) : null);
    }

    const value: OperationContext = {
        user,
        isRestoringSession,
        authManager,
        subscribeToSocket,
        executeApiRequest,
        isAdministrationMode: adminId !== undefined && adminId === administrationUserId,
        setAdministrationMode
    };
    return <OPERATION_CONTEXT.Provider value={value}>{props.children}</OPERATION_CONTEXT.Provider>;
}
