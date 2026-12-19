import type SOCKET_ENTITY from "../../config/socket/socket-entity";
import type { SessionResponse, SessionVersion } from "../auth/session";
import type { ExecuteApiRequest } from "../operation/operation-context";
import type { ApiErrorResponse, ApiResponse } from "../api/api-response";

export type SocketEntity = (typeof SOCKET_ENTITY)[keyof typeof SOCKET_ENTITY];
export type SocketSession = { readonly id: string; readonly expiresAt: string };

type SocketNotification = { readonly entity: SocketEntity; readonly version: string };

export type SocketMessage =
    SocketNotification | { readonly subscribed: SocketEntity[] } | Pick<ApiErrorResponse, "code" | "message">;
export type SocketSignal = SocketNotification | { readonly entity: SocketEntity; readonly sync: true };

export type SocketDependencies = {
    readonly executeApiRequest: ExecuteApiRequest;
    readonly getSessionVersion: () => SessionVersion;
    readonly renewAuth: (version: SessionVersion) => Promise<ApiResponse<SessionResponse>>;
};

export type SocketStartOptions = {
    readonly entities: SocketEntity[];
    readonly dependencies: SocketDependencies;
};

export type SocketSubscription = {
    readonly entity: SocketEntity;
    readonly notify: (signal: SocketSignal) => void;
};

export type SocketConnection = {
    readonly id: string;
    readonly socket: WebSocket;
    subscribed: boolean;
    extending: boolean;
    revision?: number;
};

export type SocketChannel = SocketStartOptions & {
    retryDelay: number;
    timer?: ReturnType<typeof setTimeout>;
    connection?: SocketConnection;
};
