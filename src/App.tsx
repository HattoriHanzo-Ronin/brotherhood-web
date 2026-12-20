import { useState } from "react";
import { Navigate, NavLink, Outlet, Route, Routes, useMatch } from "react-router";
import NavigationMenu from "./components/navigation-menu";
import ProtectedRoute from "./components/protected-route";
import { useTheme } from "./components/theme-provider";
import USER_ROLE from "./config/auth/user-role";
import NAVIGATION_ROUTES from "./config/navigation/navigation-routes";
import AdminLogsPage from "./pages/admin-logs-page";
import AdminUsersPage from "./pages/admin-users-page";
import SquadCatsPage from "./pages/squad-cats-page";
import CatVsZombiesPage from "./pages/cat-vs-zombies-page";
import LoginPage from "./pages/login-page";
import NotFoundPage from "./pages/not-found-page";
import SettingsPage from "./pages/settings-page";

function NavigationLayout() {
    const { mode } = useTheme();
    const {
        CAT_VS_ZOMBIES: { path, label },
        SQUAD_CATS: { path: squadPath, label: squadLabel },
        ADMIN_USERS: { path: usersPath, label: usersLabel }
    } = NAVIGATION_ROUTES;
    const isCatalog = useMatch(path) !== null;
    const isSquadPage = useMatch(squadPath) !== null;
    const isUsersPage = useMatch(usersPath) !== null;
    const [searchTarget, setSearchTarget] = useState<HTMLDivElement | null>(null);

    return (
        <div className="app-shell" data-theme={mode}>
            <NavigationMenu>
                {(isCatalog || isSquadPage) && (
                    <nav className="app-game-navigation" aria-label={label}>
                        <NavLink to={path} end>
                            Personajes del pueblo
                        </NavLink>
                        <NavLink to={squadPath} end>
                            {squadLabel}
                        </NavLink>
                    </nav>
                )}
                {!isCatalog && !isSquadPage && (
                    <nav className="app-game-navigation" aria-label="Navegación principal">
                        <NavLink to={path} end>
                            Inicio
                        </NavLink>
                        {isUsersPage && (
                            <NavLink to={usersPath} end>
                                {usersLabel}
                            </NavLink>
                        )}
                    </nav>
                )}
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
    const {
        CAT_VS_ZOMBIES: { path: catalogPath },
        SQUAD_CATS: { path: squadPath },
        LOGIN: { path: loginPath },
        SETTINGS: { path: settingsPath },
        ADMIN_USERS: { path: usersPath },
        ADMIN_LOGS: { path: logsPath }
    } = NAVIGATION_ROUTES;

    return (
        <Routes>
            <Route element={<NavigationLayout />}>
                <Route index element={<Navigate to={catalogPath} replace />} />
                <Route path={catalogPath} element={<CatVsZombiesPage />} />
                <Route path={squadPath} element={<SquadCatsPage />} />
                <Route path={loginPath} element={<LoginPage />} />
                <Route element={<ProtectedRoute />}>
                    <Route path={settingsPath} element={<SettingsPage />} />
                </Route>
                <Route element={<ProtectedRoute role={admin} />}>
                    <Route path={usersPath} element={<AdminUsersPage />} />
                </Route>
                <Route element={<ProtectedRoute role={admin} scope={admin} />}>
                    <Route path={logsPath} element={<AdminLogsPage />} />
                </Route>
                <Route path="*" element={<NotFoundPage />} />
            </Route>
        </Routes>
    );
}
