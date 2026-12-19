import type ApiUtils from "../../utils/api-utils";
import type AuthUtils from "../../utils/auth-utils";
import type { ApiResponse } from "../api/api-response";
import type { SessionUser } from "../auth/session";

export type ApiOperation<T> = (api: ApiUtils) => Promise<ApiResponse<T>>;
export type ExecuteApiRequest = <T>(request: ApiOperation<T>) => Promise<ApiResponse<T>>;

/** Authentication, notifications and API operations shared by the routed screens */
export type OperationContext = {
    readonly user: SessionUser | null;
    readonly isRestoringSession: boolean;
    readonly authManager: AuthUtils;
    readonly subscribeToSocket: ApiUtils["subscribeToSocket"];
    readonly isAdministrationMode: boolean;
    readonly setAdministrationMode: (enabled: boolean) => void;
    readonly executeApiRequest: ExecuteApiRequest;
};
