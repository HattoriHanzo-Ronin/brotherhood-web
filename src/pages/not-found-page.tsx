import { Link } from "react-router";
import NAVIGATION_ROUTES from "../config/navigation/navigation-routes";

export default function NotFoundPage() {
    return (
        <section>
            <h1>Página no encontrada</h1>
            <Link to={NAVIGATION_ROUTES.CAT_VS_ZOMBIES.path}>Volver al inicio</Link>
        </section>
    );
}
