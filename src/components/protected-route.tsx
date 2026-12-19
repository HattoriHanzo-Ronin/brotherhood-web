import { Navigate, Outlet, useOutletContext } from "react-router";
import NAVIGATION_ROUTES from "../config/navigation/navigation-routes";
import type { ProtectedRouteProps } from "../types/auth/protected-route";
import { useOperationContext } from "./operation-provider";

export default function ProtectedRoute(props: ProtectedRouteProps) {
    const { role, scope } = props;
    const searchTarget = useOutletContext<HTMLDivElement | null>();
    const { LOGIN, CAT_VS_ZOMBIES } = NAVIGATION_ROUTES;
    const { user, isRestoringSession } = useOperationContext();
    if (isRestoringSession) {
        return <p role="status">Comprobando sesión…</p>;
    }

    if (!user) {
        return <Navigate to={LOGIN.path} replace />;
    }

    if ((role && !user.roles.includes(role)) || (scope && !user.scope?.includes(scope))) {
        return <Navigate to={CAT_VS_ZOMBIES.path} replace />;
    }

    return <Outlet context={searchTarget} />;
}
