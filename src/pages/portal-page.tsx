import PortalFeed from "../components/portal-feed";
import { useOperationContext } from "../components/operation-provider";
import USER_ROLE from "../config/auth/user-role";
import NAVIGATION_ROUTES from "../config/navigation/navigation-routes";
import "../styles/pages/forum-page.css";
import "../styles/pages/portal-page.css";

export default function PortalPage() {
    const { user, isRestoringSession } = useOperationContext();

    return (
        <section className="forum-page portal-page" aria-label={NAVIGATION_ROUTES.PORTAL.label}>
            {isRestoringSession ? (
                <p role="status">Comprobando sesión…</p>
            ) : user?.roles.includes(USER_ROLE.forum) ? (
                <PortalFeed key={user.id} />
            ) : (
                <p>Debes iniciar sesión con acceso al foro para ver las publicaciones.</p>
            )}
        </section>
    );
}
