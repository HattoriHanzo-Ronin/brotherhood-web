import { NavLink, Outlet, Route, Routes } from "react-router";
import NavigationMenu from "./components/navigation-menu";
import { useTheme } from "./components/theme-provider";
import NAVIGATION_ROUTES from "./config/navigation/navigation-routes";
import NotFoundPage from "./pages/not-found-page";
import HomePage from "./pages/home-page";
function NavigationLayout() {
    const { mode } = useTheme();
    const { path } = NAVIGATION_ROUTES.HOME;
    return (
        <div className="app-shell" data-theme={mode}>
            <NavigationMenu>
                <nav className="app-game-navigation" aria-label="Navegación principal">
                    <NavLink to={path} end>
                        Inicio
                    </NavLink>
                </nav>
            </NavigationMenu>
            <main className="app-content">
                <Outlet />
            </main>
        </div>
    );
}
export default function App() {
    return (
        <Routes>
            <Route element={<NavigationLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="*" element={<NotFoundPage />} />
            </Route>
        </Routes>
    );
}
