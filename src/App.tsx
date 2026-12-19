import { useState } from "react";
import { Navigate, NavLink, Outlet, Route, Routes, useMatch } from "react-router";
import NavigationMenu from "./components/navigation-menu";
import { useTheme } from "./components/theme-provider";
import NAVIGATION_ROUTES from "./config/navigation/navigation-routes";
import NotFoundPage from "./pages/not-found-page";
import CatVsZombiesPage from "./pages/cat-vs-zombies-page";
import LoginPage from "./pages/login-page";
import ProtectedRoute from "./components/protected-route";
import USER_ROLE from "./config/auth/user-role";
import SettingsPage from "./pages/settings-page";
import AdminUsersPage from "./pages/admin-users-page";
import AdminLogsPage from "./pages/admin-logs-page";
function NavigationLayout() {
    const { mode } = useTheme();
    const { path } = NAVIGATION_ROUTES.CAT_VS_ZOMBIES;
    const { path: usersPath, label: usersLabel } = NAVIGATION_ROUTES.ADMIN_USERS;
    const isUsersPage = useMatch(usersPath) !== null;
    const [searchTarget, setSearchTarget] = useState<HTMLDivElement | null>(null);
    return (
        <div className="app-shell" data-theme={mode}>
            <NavigationMenu>
                <nav className="app-game-navigation" aria-label="Navegación principal">
                    <NavLink to={path} end>
                        Personajes del pueblo
                    </NavLink>
                    {isUsersPage && (
                        <NavLink to={usersPath} end>
                            {usersLabel}
                        </NavLink>
                    )}
                </nav>
                <div className="app-search-target" ref={setSearchTarget} />
            </NavigationMenu>
            <main className="app-content">
                <Outlet context={searchTarget} />
            </main>
        </div>
    );
}
export default function App() {
    const { admin } = USER_ROLE;
    return (
        <Routes>
            <Route element={<NavigationLayout />}>
                <Route index element={<Navigate to={NAVIGATION_ROUTES.CAT_VS_ZOMBIES.path} replace />} />
                <Route path={NAVIGATION_ROUTES.CAT_VS_ZOMBIES.path} element={<CatVsZombiesPage />} />
                <Route path={NAVIGATION_ROUTES.LOGIN.path} element={<LoginPage />} />
                <Route element={<ProtectedRoute />}>
                    <Route path={NAVIGATION_ROUTES.SETTINGS.path} element={<SettingsPage />} />
                </Route>
                <Route element={<ProtectedRoute role={admin} />}>
                    <Route path={NAVIGATION_ROUTES.ADMIN_USERS.path} element={<AdminUsersPage />} />
                </Route>
                <Route element={<ProtectedRoute role={admin} scope={admin} />}>
                    <Route path={NAVIGATION_ROUTES.ADMIN_LOGS.path} element={<AdminLogsPage />} />
                </Route>
                <Route path="*" element={<NotFoundPage />} />
            </Route>
        </Routes>
    );
}
