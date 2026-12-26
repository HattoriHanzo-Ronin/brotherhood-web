import { useId, useRef } from "react";
import { NavLink, useMatch, useNavigate } from "react-router";
import ApiFeedback from "./api-feedback";
import useFormSubmission from "../hooks/use-form-submission";
import USER_ROLE from "../config/auth/user-role";
import NAVIGATION_ROUTES from "../config/navigation/navigation-routes";
import { useOperationContext } from "./operation-provider";

export default function SettingsMenu() {
    const { user, authManager, isRestoringSession, isAdministrationMode, setAdministrationMode } =
        useOperationContext();
    const settingsId = useId();
    const menu = useRef<HTMLElement>(null);
    const navigate = useNavigate();
    const { error, isSubmitting, submit } = useFormSubmission();

    const {
        LOGIN,
        SETTINGS: { path: settingsPath, label: settingsLabel },
        ADMIN_USERS: { path: usersPath, label: usersLabel },
        ADMIN_LOGS: { path: logsPath, label: logsLabel },
        CAT_VS_ZOMBIES: { path: catalogPath },
        SQUAD_CATS: { path: squadPath },
        FORUM: { path: forumPath }
    } = NAVIGATION_ROUTES;

    const isSquadPage = useMatch(squadPath) !== null;
    const isForumPage = useMatch(`${forumPath}/*`) !== null;

    if (isRestoringSession) {
        return null;
    }

    if (!user) {
        return (
            <NavLink className="app-login-link" to={LOGIN.path}>
                {LOGIN.label}
            </NavLink>
        );
    }

    const { admin } = USER_ROLE;
    const { username, roles, scope } = user;

    function closeMenu() {
        menu.current?.hidePopover();
    }

    async function logout() {
        const result = await submit(() => authManager.logout());
        if (result.success) {
            closeMenu();
        }
    }

    function toggleAdministration() {
        setAdministrationMode(!isAdministrationMode);
        closeMenu();
        if (!isAdministrationMode && !isForumPage) {
            void navigate(isSquadPage ? squadPath : catalogPath);
        }
    }

    return (
        <div className="app-settings">
            <button type="button" className="app-menu-toggle" aria-label="Ajustes" popoverTarget={settingsId}>
                <span className="app-settings-icon" aria-hidden="true">
                    ⚙
                </span>
            </button>
            <nav className="app-settings-panel" aria-label="Ajustes" id={settingsId} popover="auto" ref={menu}>
                <p className="app-settings-username">{username}</p>
                <NavLink className="app-nav-link" to={settingsPath} onClick={closeMenu}>
                    {settingsLabel}
                </NavLink>
                {roles.includes(admin) && (
                    <>
                        <NavLink className="app-nav-link" to={usersPath} onClick={closeMenu}>
                            {usersLabel}
                        </NavLink>
                        {scope?.includes(admin) && (
                            <NavLink className="app-nav-link" to={logsPath} onClick={closeMenu}>
                                {logsLabel}
                            </NavLink>
                        )}
                        <button
                            className="app-nav-link"
                            type="button"
                            aria-pressed={isAdministrationMode}
                            onClick={toggleAdministration}
                        >
                            Modo administración
                        </button>
                    </>
                )}
                <ApiFeedback error={error} />
                <button
                    className="app-nav-link app-logout-action"
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => void logout()}
                >
                    {isSubmitting ? "Cerrando sesión…" : "Cerrar sesión"}
                </button>
            </nav>
        </div>
    );
}
