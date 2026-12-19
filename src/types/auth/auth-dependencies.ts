import type ApiUtils from "../../utils/api-utils";
import type { SessionUser } from "./session";

export type AuthDependencies = {
    readonly api: ApiUtils;
    readonly onUserChange: (user: SessionUser | null) => void;
};
