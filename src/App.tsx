import { useState } from "react";
import { NavLink, Outlet, Route, Routes } from "react-router";
import NavigationMenu from "./components/navigation-menu";
import { useTheme } from "./components/theme-provider";
import NAVIGATION_ROUTES from "./config/navigation/navigation-routes";
import NotFoundPage from "./pages/not-found-page";
import HomePage from "./pages/home-page";
import LoginPage from "./pages/login-page";
import ProtectedRoute from "./components/protected-route";
import SettingsPage from "./pages/settings-page";
function NavigationLayout() {
    const { mode } = useTheme();
    const { path } = NAVIGATION_ROUTES.CAT_VS_ZOMBIES;
    const [searchTarget, setSearchTarget] = useState<HTMLDivElement | null>(null);
    return (
        <div className="app-shell" data-theme={mode}>
            <NavigationMenu>
                <nav className="app-game-navigation" aria-label="Navegación principal">
                    <NavLink to={path} end>
                        Inicio
                    </NavLink>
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
    return (
        <Routes>
            <Route element={<NavigationLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path={NAVIGATION_ROUTES.CAT_VS_ZOMBIES.path} element={<HomePage />} />
                <Route path={NAVIGATION_ROUTES.LOGIN.path} element={<LoginPage />} />
                <Route element={<ProtectedRoute />}>
                    <Route path={NAVIGATION_ROUTES.SETTINGS.path} element={<SettingsPage />} />
                </Route>
                <Route path="*" element={<NotFoundPage />} />
            </Route>
        </Routes>
    );
}
