import { Link } from "react-router";
import ApiFeedback from "./api-feedback";
import ForumMessageContent from "./forum-message-content";
import ForumPostImages from "./forum-post-images";
import FORUM_PORTAL from "../config/forum-portal";
import NAVIGATION_ROUTES from "../config/navigation/navigation-routes";
import useForumResource from "../hooks/use-forum-resource";
import type { ApiResponse } from "../types/api/api-response";
import type { ForumPortalEntry, ForumPortalSection } from "../types/forum/forum-portal";
import type ApiUtils from "../utils/api-utils";

async function loadPortal(api: ApiUtils): Promise<ApiResponse<ForumPortalSection[]>> {
    const categories = await api.getForumCategories();
    if (!categories.success) {
        return categories;
    }

    const { THREAD_LIMIT, CATEGORY_NAMES } = FORUM_PORTAL;
    const available = categories.data.filter(function matchesPortalCategory({ name }) {
        return CATEGORY_NAMES.some(function matchesName(categoryName) {
            return name.toLocaleLowerCase("es").includes(categoryName.toLocaleLowerCase("es"));
        });
    });
    const pages = await Promise.all(
        available.map(async (category) => {
            const response = await api.listForumThreads({
                category_id: category.id,
                page: 1,
                limit: THREAD_LIMIT,
                sort: "created_at"
            });
            return { category, response };
        })
    );
    const failed = pages.find(({ response }) => !response.success);
    if (failed && !failed.response.success) {
        return failed.response;
    }

    const sections = await Promise.all(
        pages.map(async ({ category, response: threadPage }): Promise<ForumPortalSection> => {
            const threads = threadPage.success ? threadPage.data.data : [];
            const entries = await Promise.all(
                threads.map(async (thread): Promise<ForumPortalEntry> => {
                    const response = await api.listForumPosts({ thread_id: thread.id, page: 1 });
                    const post = response.success
                        ? ({
                              success: true,
                              data: response.data.data.find(({ is_initial }) => is_initial) ?? null
                          } as const)
                        : response;
                    return { thread, post };
                })
            );
            return { category, entries };
        })
    );

    return { success: true, data: sections };
}

function PortalCard(props: ForumPortalEntry) {
    const { thread, post } = props;
    const { id, title, created_at, author } = thread;
    const threadPath = `${NAVIGATION_ROUTES.FORUM.path}/hilos/${encodeURIComponent(id)}`;
    return (
        <article className="forum-panel portal-card">
            <header className="portal-card-heading">
                <h3>
                    <Link to={threadPath}>{title}</Link>
                </h3>
                <p>
                    {author?.username ?? "Autor no disponible"}
                    {created_at && (
                        <>
                            {" · "}
                            <time dateTime={created_at}>{new Date(created_at).toLocaleString("es")}</time>
                        </>
                    )}
                </p>
            </header>
            <div className="portal-card-preview">
                {post.success && post.data && (
                    <>
                        <div className="forum-post-content">
                            <ForumMessageContent content={post.data.content} postId={post.data.id} />
                        </div>
                        <ForumPostImages
                            postId={post.data.id}
                            content={post.data.content}
                            canModerate={false}
                            isEditing={false}
                        />
                    </>
                )}
                {post.success && !post.data && <p>El mensaje inicial ya no está disponible.</p>}
                {!post.success && <ApiFeedback error={post.error} />}
            </div>
            <footer>
                <Link className="portal-read-thread" to={threadPath}>
                    Leer hilo
                </Link>
            </footer>
        </article>
    );
}

export default function PortalFeed() {
    const { result, refresh } = useForumResource(loadPortal);
    const { path } = NAVIGATION_ROUTES.FORUM;
    if (!result) {
        return <p role="status">Cargando publicaciones…</p>;
    }

    if (!result.success) {
        return (
            <>
                <ApiFeedback error={result.error} />
                <button className="form-action-secondary" type="button" onClick={refresh}>
                    Reintentar
                </button>
            </>
        );
    }

    return (
        <div className="portal-sections">
            {result.data.length === 0 && <p>Todavía no hay categorías de guías o noticias y eventos.</p>}
            {result.data.map(function renderSection({ category, entries }) {
                return (
                    <section className="portal-section" key={category.id} aria-label={category.name}>
                        <h2 className="portal-section-heading">
                            <Link to={`${path}/categorias/${encodeURIComponent(category.id)}`}>{category.name}</Link>
                        </h2>
                        {entries.length === 0 && <p>Todavía no hay publicaciones.</p>}
                        <div className="portal-feed">
                            {entries.map(function renderCard(entry) {
                                return <PortalCard key={entry.thread.id} {...entry} />;
                            })}
                        </div>
                    </section>
                );
            })}
        </div>
    );
}
