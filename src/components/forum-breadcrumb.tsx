import { Link } from "react-router";
import NAVIGATION_ROUTES from "../config/navigation/navigation-routes";
import type { ForumBreadcrumbProps } from "../types/forum/forum";

export default function ForumBreadcrumb(props: ForumBreadcrumbProps) {
    const { items = [] } = props;
    const { path, label } = NAVIGATION_ROUTES.FORUM;

    return (
        <nav className="forum-breadcrumb" aria-label="Ruta del foro">
            <ol role="list">
                <li>
                    <Link to={path}>{label}</Link>
                </li>
                {items.map(function renderItem({ label: itemLabel, path: itemPath }) {
                    return (
                        <li key={itemPath ?? "current"}>
                            <span className="forum-breadcrumb-separator" aria-hidden="true">
                                &gt;
                            </span>
                            {itemPath ? (
                                <Link to={itemPath}>{itemLabel}</Link>
                            ) : (
                                <span aria-current="page">{itemLabel}</span>
                            )}
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}
