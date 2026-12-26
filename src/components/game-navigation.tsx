import { useCallback, useEffect, useId, useRef } from "react";
import { NavLink, useMatch } from "react-router";
import USER_ROLE from "../config/auth/user-role";
import { useOperationContext } from "./operation-provider";
import NAVIGATION_ROUTES from "../config/navigation/navigation-routes";

export default function GameNavigation() {
    const {
        PORTAL: { path: portalPath, label: portalLabel },
        CAT_VS_ZOMBIES: { path },
        FORUM: { path: forumPath, label: forumLabel },
        SQUAD_CATS: { path: squadPath, label: squadLabel }
    } = NAVIGATION_ROUTES;
    const isPortalPage = useMatch(portalPath) !== null;
    const isSquadPage = useMatch(squadPath) !== null;
    const isForumPage = useMatch(`${forumPath}/*`) !== null;
    const { user } = useOperationContext();
    const canReadForum = user?.roles.includes(USER_ROLE.forum);
    const activeLabel = isPortalPage
        ? portalLabel
        : isForumPage
          ? forumLabel
          : isSquadPage
            ? squadLabel
            : "Personajes del pueblo";
    const id = useId();
    const menu = useRef<HTMLElement>(null);
    const closeMenu = useCallback(() => menu.current?.hidePopover(), []);

    useEffect(() => {
        window.addEventListener("resize", closeMenu);
        return () => window.removeEventListener("resize", closeMenu);
    }, [closeMenu]);

    const links = (
        <>
            <NavLink to={portalPath} end onClick={closeMenu}>
                {portalLabel}
            </NavLink>
            <NavLink to={path} end onClick={closeMenu}>
                Personajes del pueblo
            </NavLink>
            <NavLink to={squadPath} end onClick={closeMenu}>
                {squadLabel}
            </NavLink>
            {canReadForum && (
                <NavLink to={forumPath} onClick={closeMenu}>
                    {forumLabel}
                </NavLink>
            )}
        </>
    );

    return (
        <div className="app-game-navigation app-game-navigation-responsive">
            <nav className="app-game-navigation-desktop" aria-label="Navegación principal">
                {links}
            </nav>
            <div className="app-game-navigation-compact">
                <button
                    type="button"
                    className="app-menu-toggle app-game-navigation-toggle"
                    popoverTarget={id}
                    aria-label="Navegación principal"
                    title={activeLabel}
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
                    <span>{activeLabel}</span>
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
                <nav
                    className="app-game-navigation-dropdown"
                    aria-label="Navegación principal"
                    id={id}
                    popover="auto"
                    ref={menu}
                >
                    {links}
                </nav>
            </div>
        </div>
    );
}
