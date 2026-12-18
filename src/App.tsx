import { Outlet, Route, Routes } from "react-router";
import NavigationMenu from "./components/navigation-menu";
import NAVIGATION_ROUTES from "./config/navigation/navigation-routes";
import HomePage from "./pages/home-page";
import NotFoundPage from "./pages/not-found-page";

function NavigationLayout() {
    return (
        <div className="app-shell">
            <NavigationMenu />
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
                <Route path={NAVIGATION_ROUTES.HOME.path} element={<HomePage />} />
                <Route path="*" element={<NotFoundPage />} />
            </Route>
        </Routes>
    );
}
