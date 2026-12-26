import { useCallback, useState } from "react";
import { Link } from "react-router";
import ForumDelete from "./forum-delete";
import ForumModeration from "./forum-moderation";
import ForumStructureForm from "./forum-structure-form";
import NAVIGATION_ROUTES from "../config/navigation/navigation-routes";
import useForumResource from "../hooks/use-forum-resource";
import type { ForumCategoryRowProps, ForumGroupPanelProps } from "../types/forum/forum";
import type ApiUtils from "../utils/api-utils";

function CategoryRow(props: ForumCategoryRowProps) {
    const { category, canManage, refresh } = props;
    const { id, name, description, admin_only_threads } = category;
    const { path } = NAVIGATION_ROUTES.FORUM;
    const loadLatest = useCallback(
        (api: ApiUtils) => api.listForumThreads({ category_id: id, page: 1, limit: 1, sort: "created_at" }),
        [id]
    );
    const { result } = useForumResource(loadLatest);
    const threadPage = result?.success ? result.data : undefined;
    const latest = threadPage?.data[0];
    const total = threadPage?.total;

    return (
        <li className="forum-category-row">
            <div className="forum-row-content">
                <h3>
                    <Link to={`${path}/categorias/${encodeURIComponent(id)}`}>{name}</Link>
                </h3>
                {description && <p>{description}</p>}
            </div>
            {total !== undefined && (
                <p className="forum-row-count">
                    <strong>{total.toLocaleString("es")}</strong>
                    <span>{total === 1 ? "hilo" : "hilos"}</span>
                </p>
            )}
            {latest ? (
                <div className="forum-latest" role="group" aria-label="Último hilo">
                    <Link to={`${path}/hilos/${encodeURIComponent(latest.id)}`}>{latest.title}</Link>
                    <p>
                        {latest.author?.username ?? "Autor no disponible"}
                        {latest.created_at && (
                            <>
                                {" · "}
                                <time dateTime={latest.created_at}>
                                    {new Date(latest.created_at).toLocaleString("es")}
                                </time>
                            </>
                        )}
                    </p>
                </div>
            ) : (
                result && <p className="forum-latest">{result.success ? "Sin hilos" : "Último hilo no disponible."}</p>
            )}
            {canManage && (
                <ForumModeration
                    restricted={admin_only_threads}
                    toggleLabel={
                        admin_only_threads
                            ? `Permitir a miembros abrir hilos en ${name}`
                            : `Restringir a administradores la creación de hilos en ${name}`
                    }
                    toggle={function toggleRestriction(api) {
                        return api.updateForumCategory({ id, changes: { admin_only_threads: !admin_only_threads } });
                    }}
                    onChanged={refresh}
                    deletion={{
                        label: `Eliminar categoría ${name}`,
                        confirmation: `¿Eliminar «${name}» y todos sus hilos y mensajes?`,
                        request: (api) => api.deleteForumCategory({ id }),
                        onDeleted: refresh
                    }}
                />
            )}
        </li>
    );
}

export default function ForumGroupPanel(props: ForumGroupPanelProps) {
    const { group, categories, canManage, refresh } = props;
    const { id: groupId, name: groupName } = group;
    const [isManaging, setIsManaging] = useState<boolean>(false);

    return (
        <section className="forum-panel">
            <header className="forum-heading forum-group-heading">
                <h2>{groupName}</h2>
                {canManage && (
                    <div className="forum-actions">
                        <button
                            type="button"
                            className="form-action-secondary"
                            aria-expanded={isManaging}
                            onClick={() => setIsManaging(!isManaging)}
                        >
                            Administrar grupo
                        </button>
                    </div>
                )}
            </header>
            {categories.length === 0 && <p>Todavía no hay categorías en este grupo.</p>}
            {categories.length > 0 && (
                <ul className="forum-list forum-category-list">
                    {categories.map(function renderCategory(category) {
                        return (
                            <CategoryRow
                                key={category.id}
                                category={category}
                                canManage={canManage}
                                refresh={refresh}
                            />
                        );
                    })}
                </ul>
            )}
            {canManage && isManaging && (
                <div className="forum-administration">
                    <ForumStructureForm group={group} onChanged={refresh} onSaved={() => setIsManaging(false)} />
                    <div className="forum-toolbar forum-actions">
                        <ForumDelete
                            label="Eliminar grupo"
                            confirmation={`¿Eliminar «${groupName}» y todas sus categorías, hilos y mensajes?`}
                            request={(api) => api.deleteForumGroup({ id: groupId })}
                            onDeleted={refresh}
                        />
                    </div>
                </div>
            )}
        </section>
    );
}
