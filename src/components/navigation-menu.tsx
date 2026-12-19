import { NavLink } from "react-router";
import NAVIGATION_ROUTES from "../config/navigation/navigation-routes";
import "../styles/components/navigation-menu.css";

export default function NavigationMenu() {
    const { path, label } = NAVIGATION_ROUTES.HOME;

    return (
        <header className="app-header">
            <span className="app-brand">Web NFT</span>
            <nav aria-label="Navegación principal">
                <NavLink className="app-nav-link" to={path} end>
                    {label}
                </NavLink>
            </nav>
        </header>
    );
}
