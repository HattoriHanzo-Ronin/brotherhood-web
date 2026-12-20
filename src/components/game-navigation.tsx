import { useCallback, useEffect, useId, useRef } from "react";
import { NavLink, useMatch } from "react-router";
import NAVIGATION_ROUTES from "../config/navigation/navigation-routes";

export default function GameNavigation() {
    const {
        CAT_VS_ZOMBIES: { path, label },
        SQUAD_CATS: { path: squadPath, label: squadLabel }
    } = NAVIGATION_ROUTES;
    const isSquadPage = useMatch(squadPath) !== null;
    const id = useId();
    const menu = useRef<HTMLElement>(null);
    const closeMenu = useCallback(() => menu.current?.hidePopover(), []);

    useEffect(() => {
        window.addEventListener("resize", closeMenu);
        return () => window.removeEventListener("resize", closeMenu);
    }, [closeMenu]);

    const links = (
        <>
            <NavLink to={path} end onClick={closeMenu}>
                Personajes del pueblo
            </NavLink>
            <NavLink to={squadPath} end onClick={closeMenu}>
                {squadLabel}
            </NavLink>
        </>
    );

    return (
        <div className="app-game-navigation app-game-navigation-responsive">
            <nav className="app-game-navigation-desktop" aria-label={label}>
                {links}
            </nav>
            <div className="app-game-navigation-compact">
                <button
                    type="button"
                    className="app-menu-toggle app-game-navigation-toggle"
                    popoverTarget={id}
                    aria-label="Navegación del juego"
                    title={isSquadPage ? squadLabel : "Personajes del pueblo"}
                >
                    <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        aria-hidden="true"
                    >
                        <path d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                    <span>{isSquadPage ? squadLabel : "Personajes del pueblo"}</span>
                    <svg
                        className="app-game-navigation-chevron"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        <path d="m6 9 6 6 6-6" />
                    </svg>
                </button>
                <nav className="app-game-navigation-dropdown" aria-label={label} id={id} popover="auto" ref={menu}>
                    {links}
                </nav>
            </div>
        </div>
    );
}
