import { useState } from "react";
import { NavLink, Outlet, Route, Routes, useMatch } from "react-router";
import GameNavigation from "./components/game-navigation";
import NavigationMenu from "./components/navigation-menu";
import ProtectedRoute from "./components/protected-route";
import { useTheme } from "./components/theme-provider";
import USER_ROLE from "./config/auth/user-role";
import NAVIGATION_ROUTES from "./config/navigation/navigation-routes";
import AdminLogsPage from "./pages/admin-logs-page";
import AdminUsersPage from "./pages/admin-users-page";
import SquadCatsPage from "./pages/squad-cats-page";
import CatVsZombiesPage from "./pages/cat-vs-zombies-page";
import PortalPage from "./pages/portal-page";
import ForumPage from "./pages/forum-page";
import ForumCategoryPage from "./pages/forum-category-page";
import ForumThreadPage from "./pages/forum-thread-page";
import LoginPage from "./pages/login-page";
import NotFoundPage from "./pages/not-found-page";
import SettingsPage from "./pages/settings-page";

function NavigationLayout() {
    const { mode } = useTheme();
    const {
        PORTAL: { path: portalPath },
        CAT_VS_ZOMBIES: { path },
        SQUAD_CATS: { path: squadPath },
        FORUM: { path: forumPath },
        ADMIN_USERS: { path: usersPath, label: usersLabel }
    } = NAVIGATION_ROUTES;
    const isPortal = useMatch(portalPath) !== null;
    const isCatalog = useMatch(path) !== null;
    const isSquadPage = useMatch(squadPath) !== null;
    const isForumPage = useMatch(`${forumPath}/*`) !== null;
    const showGameNavigation = isPortal || isCatalog || isSquadPage || isForumPage;
    const isUsersPage = useMatch(usersPath) !== null;
    const [searchTarget, setSearchTarget] = useState<HTMLDivElement | null>(null);

    return (
        <div className="app-shell" data-theme={mode}>
            <NavigationMenu>
                {showGameNavigation && <GameNavigation />}
                {!showGameNavigation && (
                    <nav className="app-game-navigation" aria-label="Navegación principal">
                        <NavLink to={portalPath} end>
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
            <footer className="app-footer">
                <span>©</span>
                <a href="https://github.com/HattoriHanzo-Ronin" target="_blank" rel="noopener noreferrer">
                    HattoriHanzo-Ronin
                </a>
            </footer>
        </div>
    );
}

export default function App() {
    const { admin, forum } = USER_ROLE;
    const {
        CAT_VS_ZOMBIES: { path: catalogPath },
        SQUAD_CATS: { path: squadPath },
        LOGIN: { path: loginPath },
        FORUM: { path: forumPath },
        SETTINGS: { path: settingsPath },
        ADMIN_USERS: { path: usersPath },
        ADMIN_LOGS: { path: logsPath }
    } = NAVIGATION_ROUTES;

    return (
        <Routes>
            <Route element={<NavigationLayout />}>
                <Route index element={<PortalPage />} />
                <Route path={catalogPath} element={<CatVsZombiesPage />} />
                <Route path={squadPath} element={<SquadCatsPage />} />
                <Route path={loginPath} element={<LoginPage />} />
                <Route element={<ProtectedRoute />}>
                    <Route path={settingsPath} element={<SettingsPage />} />
                </Route>
                <Route element={<ProtectedRoute role={forum} />}>
                    <Route path={forumPath} element={<ForumPage />} />
                    <Route path={`${forumPath}/categorias/:categoryId`} element={<ForumCategoryPage />} />
                    <Route path={`${forumPath}/hilos/:threadId`} element={<ForumThreadPage />} />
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
