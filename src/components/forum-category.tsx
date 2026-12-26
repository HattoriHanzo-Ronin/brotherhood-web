import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useOutletContext } from "react-router";
import NameSearchControl from "./name-search-control";
import ApiFeedback from "./api-feedback";
import ForumBreadcrumb from "./forum-breadcrumb";
import ForumComposer from "./forum-composer";
import ForumDelete from "./forum-delete";
import ForumMessageContent from "./forum-message-content";
import ForumModeration from "./forum-moderation";
import ForumPagination from "./forum-pagination";
import ForumStructureForm from "./forum-structure-form";
import { useOperationContext } from "./operation-provider";
import USER_ROLE from "../config/auth/user-role";
import NAVIGATION_ROUTES from "../config/navigation/navigation-routes";
import useForumResource from "../hooks/use-forum-resource";
import useForumStructure from "../hooks/use-forum-structure";
import type { ApiResponse } from "../types/api/api-response";
import type {
    ForumLocationProps,
    ForumPost,
    ForumSort,
    ForumThreadRowProps,
    ForumThreadSearch
} from "../types/forum/forum";
import type ApiUtils from "../utils/api-utils";

const SEARCH_DELAY_MS = 300;

function ThreadRow(props: ForumThreadRowProps) {
    const { thread, canManage, onChanged, onDeleted } = props;
    const { id, title, author, created_at, last_activity_at, is_locked, post_count } = thread;
    const { path } = NAVIGATION_ROUTES.FORUM;
    const loadLatest = useCallback(
        async (api: ApiUtils): Promise<ApiResponse<ForumPost | null>> => {
            if (!post_count) {
                return { success: true, data: null };
            }

            let response = await api.listForumPosts({ thread_id: id, page: post_count, limit: 1 });
            if (response.success && response.data.total && response.data.total !== post_count) {
                response = await api.listForumPosts({ thread_id: id, page: response.data.total, limit: 1 });
            }

            return response.success ? { success: true, data: response.data.data[0] ?? null } : response;
        },
        [id, post_count]
    );
    const { result } = useForumResource(loadLatest);
    const latest = result?.success ? result.data : null;
    const lastDate = latest?.created_at ?? last_activity_at;
    const replyCount = Math.max(0, post_count - 1);

    return (
        <li className="forum-thread-row">
            <div className="forum-row-content">
                <Link to={`${path}/hilos/${encodeURIComponent(id)}`}>{title}</Link>
                {is_locked && <span className="forum-locked">Cerrado</span>}
                <p>
                    Por {author?.username ?? "Autor no disponible"}
                    {created_at && (
                        <>
                            {" · "}
                            <time dateTime={created_at}>{new Date(created_at).toLocaleDateString("es")}</time>
                        </>
                    )}
                </p>
            </div>
            <p className="forum-row-count">
                <strong>{replyCount.toLocaleString("es")}</strong>
                <span>{replyCount === 1 ? "respuesta" : "respuestas"}</span>
            </p>
            {lastDate && (
                <div className="forum-latest" role="group" aria-label="Último mensaje">
                    <strong>{latest ? (latest.author?.username ?? "Autor eliminado") : "Último mensaje"}</strong>
                    <p>
                        <time dateTime={lastDate}>{new Date(lastDate).toLocaleString("es")}</time>
                    </p>
                    {latest && (
                        <div className="forum-latest-content">
                            <ForumMessageContent content={latest.content} />
                        </div>
                    )}
                </div>
            )}
            {canManage && (
                <ForumModeration
                    restricted={is_locked}
                    toggleLabel={is_locked ? `Reabrir hilo ${title}` : `Cerrar hilo ${title}`}
                    toggle={(api) => api.updateForumThread({ id, changes: { is_locked: !is_locked } })}
                    onChanged={onChanged}
                    deletion={{
                        label: `Eliminar hilo ${title}`,
                        confirmation: `¿Eliminar «${title}» y todos sus mensajes?`,
                        request: (api) => api.deleteForumThread({ id }),
                        onDeleted
                    }}
                />
            )}
        </li>
    );
}

export default function ForumCategory(props: ForumLocationProps) {
    const { id } = props;
    const { user, isAdministrationMode } = useOperationContext();
    const isAdmin = user?.roles.includes(USER_ROLE.admin) ?? false;
    const canManage = isAdministrationMode && isAdmin;
    const [openPanel, setOpenPanel] = useState<"thread" | "category" | null>(null);
    const searchTarget = useOutletContext<HTMLDivElement | null>();
    const [query, setQuery] = useState<string>("");
    const [{ page, search }, setThreadSearch] = useState<ForumThreadSearch>({ page: 1 });
    const requestedSearch = query.trim() || undefined;
    const searchPending = requestedSearch !== search;

    useEffect(() => {
        if (!searchPending) {
            return undefined;
        }

        const timer = window.setTimeout(
            () => setThreadSearch({ page: 1, search: requestedSearch }),
            requestedSearch ? SEARCH_DELAY_MS : 0
        );
        return () => window.clearTimeout(timer);
    }, [requestedSearch, searchPending]);

    function setPage(nextPage: number) {
        setThreadSearch({ page: nextPage, search });
    }
    const [sort, setSort] = useState<ForumSort>("latest_activity");
    const load = useCallback(
        (api: ApiUtils) => api.listForumThreads({ category_id: id, page, sort, search }),
        [id, page, sort, search]
    );
    const { result: threadResult, refresh: refreshThreads } = useForumResource(load);
    const result = searchPending ? null : threadResult;
    const { result: structure, refresh } = useForumStructure();
    const navigate = useNavigate();
    const { path } = NAVIGATION_ROUTES.FORUM;
    const category = structure?.success
        ? structure.data.categories.find(({ id: categoryId }) => categoryId === id)
        : undefined;

    function handleThreadDeleted() {
        if (result?.success && result.data.data.length === 1 && page > 1) {
            setPage(Math.max(1, Math.ceil((result.data.total - 1) / result.data.limit)));
        }

        refreshThreads();
    }

    return (
        <div className="forum-page">
            <NameSearchControl
                target={searchTarget}
                query={query}
                onQueryChange={setQuery}
                label="Buscar hilos por título"
            />
            <ForumBreadcrumb items={category ? [{ label: category.name }] : undefined} />
            {structure?.success === false && <ApiFeedback error={structure.error} />}
            {structure?.success && !category && <p>La categoría ya no está disponible.</p>}
            {category && structure?.success && (
                <>
                    <header className="forum-heading">
                        <div>
                            <h1>{category.name}</h1>
                            {category.description && <p>{category.description}</p>}
                        </div>
                        <div className="forum-actions">
                            {(isAdmin || !category.admin_only_threads) && (
                                <button
                                    type="button"
                                    className="form-action"
                                    aria-expanded={openPanel === "thread"}
                                    onClick={() => setOpenPanel(openPanel === "thread" ? null : "thread")}
                                >
                                    Abrir hilo
                                </button>
                            )}
                            {canManage && (
                                <button
                                    type="button"
                                    className="form-action-secondary"
                                    aria-expanded={openPanel === "category"}
                                    onClick={() => setOpenPanel(openPanel === "category" ? null : "category")}
                                >
                                    Administrar categoría
                                </button>
                            )}
                        </div>
                    </header>
                    {(isAdmin || !category.admin_only_threads) && (
                        <div hidden={openPanel !== "thread"}>
                            <ForumComposer categoryId={id} canManage={canManage} refresh={refresh} />
                        </div>
                    )}
                    {canManage && openPanel === "category" && (
                        <div className="forum-administration forum-admin-panel">
                            <ForumStructureForm
                                key={JSON.stringify(category)}
                                category={category}
                                groups={structure.data.groups}
                                onCategorySaved={refresh}
                            />
                            <ForumDelete
                                label="Eliminar categoría"
                                confirmation="¿Eliminar esta categoría y todos sus hilos y mensajes?"
                                request={(api) => api.deleteForumCategory({ id })}
                                onDeleted={() => void navigate(path)}
                            />
                        </div>
                    )}
                </>
            )}
            <label className="forum-toolbar">
                Orden
                <select
                    value={sort}
                    onChange={({ currentTarget: { value } }) => {
                        setSort(value === "created_at" ? "created_at" : "latest_activity");
                        setPage(1);
                    }}
                >
                    <option value="latest_activity">Última actividad</option>
                    <option value="created_at">Más recientes</option>
                </select>
            </label>
            {!result && <p role="status">{requestedSearch ? "Buscando hilos…" : "Cargando hilos…"}</p>}
            {result?.success === false && <ApiFeedback error={result.error} />}
            {result?.success && (
                <>
                    {result.data.data.length === 0 && (
                        <p>
                            {search ? "No hay hilos con ese título en esta categoría." : "No hay hilos en esta página."}
                        </p>
                    )}
                    {result.data.data.length > 0 && (
                        <ul className="forum-list forum-panel">
                            {result.data.data.map(function renderThread(thread) {
                                return (
                                    <ThreadRow
                                        key={thread.id}
                                        thread={thread}
                                        canManage={canManage}
                                        onChanged={refreshThreads}
                                        onDeleted={handleThreadDeleted}
                                    />
                                );
                            })}
                        </ul>
                    )}
                    <ForumPagination
                        page={result.data.page}
                        total={result.data.total}
                        limit={result.data.limit}
                        onPage={setPage}
                    />
                </>
            )}
        </div>
    );
}
