import { useCallback, useState } from "react";
import { useNavigate } from "react-router";
import ApiFeedback from "./api-feedback";
import ForumBreadcrumb from "./forum-breadcrumb";
import ForumDelete from "./forum-delete";
import ForumForm from "./forum-form";
import ForumMessageContent from "./forum-message-content";
import ForumMessageEditor from "./forum-message-editor";
import ForumPostImages from "./forum-post-images";
import ForumPagination from "./forum-pagination";
import { useOperationContext } from "./operation-provider";
import USER_ROLE from "../config/auth/user-role";
import NAVIGATION_ROUTES from "../config/navigation/navigation-routes";
import useForumResource from "../hooks/use-forum-resource";
import useForumStructure from "../hooks/use-forum-structure";
import useFormSubmission from "../hooks/use-form-submission";
import type { ForumLocationProps } from "../types/forum/forum";
import type ApiUtils from "../utils/api-utils";
import ForumMessageUtils from "../utils/forum-message-utils";
import UiUtils from "../utils/ui-utils";

export default function ForumThread(props: ForumLocationProps) {
    const { id } = props;
    const { user, executeApiRequest, isAdministrationMode } = useOperationContext();
    const canModerate = isAdministrationMode && (user?.roles.includes(USER_ROLE.admin) ?? false);
    const [imageRevision, setImageRevision] = useState<number>(0);
    const [page, setPage] = useState<number>(1);
    const [draft, setDraft] = useState<string>("");
    const [replyBlocked, setReplyBlocked] = useState<boolean>(false);
    const [editing, setEditing] = useState<boolean>(false);
    const [editingPost, setEditingPost] = useState<string | null>(null);
    const load = useCallback((api: ApiUtils) => api.getForumThread({ id }), [id]);
    const loadPosts = useCallback((api: ApiUtils) => api.listForumPosts({ thread_id: id, page }), [id, page]);
    const { result, refresh } = useForumResource(load);
    const { result: posts, refresh: refreshPosts } = useForumResource(loadPosts);
    const { result: structure } = useForumStructure();
    const { error, isSubmitting, submit } = useFormSubmission();
    const navigate = useNavigate();
    const { path } = NAVIGATION_ROUTES.FORUM;

    if (!result) {
        return <p role="status">Cargando hilo…</p>;
    }

    if (!result.success) {
        return (
            <div className="forum-page">
                <ForumBreadcrumb />
                <ApiFeedback error={result.error} />
                {draft && (
                    <label className="form-field">
                        Borrador
                        <textarea readOnly value={ForumMessageUtils.readMarkdown(draft) ?? draft} />
                    </label>
                )}
            </div>
        );
    }

    const thread = result.data;
    const { title, is_locked, category_id, author: threadAuthor } = thread;
    const canEdit = canModerate || (threadAuthor !== null && threadAuthor.id === user?.id);
    const categoryPath = `${path}/categorias/${encodeURIComponent(category_id)}`;
    const category = structure?.success
        ? structure.data.categories.find(({ id: categoryId }) => categoryId === category_id)
        : undefined;
    const locked = is_locked || replyBlocked;

    async function toggleLock() {
        const response = await submit(function changeLock() {
            return executeApiRequest((api) => api.updateForumThread({ id, changes: { is_locked: !is_locked } }));
        });
        if (response.success) {
            setReplyBlocked(response.data.is_locked);
            refresh();
        }
    }

    async function reply(data: FormData) {
        const content = UiUtils.readFormValue(data, "content");
        const response = await executeApiRequest((api) => api.createForumPost({ thread_id: id, content }));
        if (!response.success && response.error.code === "FORUM_THREAD_LOCKED") {
            setReplyBlocked(true);
            refresh();
        }

        return response;
    }

    function refreshThread() {
        setImageRevision((current) => current + 1);
        refreshPosts();
        refresh();
    }

    return (
        <div className="forum-page">
            <ForumBreadcrumb items={[{ label: category?.name ?? "Categoría", path: categoryPath }, { label: title }]} />
            <h1>{title}</h1>
            {locked && <p role="status">Hilo cerrado. No admite más respuestas.</p>}
            {canEdit && (
                <div className="forum-toolbar forum-actions">
                    <button className="form-action-secondary" onClick={() => setEditing(!editing)}>
                        {editing ? "Cancelar" : "Editar hilo"}
                    </button>
                    {canModerate && (
                        <button
                            className="form-action-secondary"
                            disabled={isSubmitting}
                            onClick={() => void toggleLock()}
                        >
                            {is_locked ? "Reabrir hilo" : "Cerrar hilo"}
                        </button>
                    )}
                    <ForumDelete
                        label="Eliminar hilo"
                        confirmation="¿Eliminar el hilo y todos sus mensajes, incluidas las respuestas de otros usuarios?"
                        request={(api) => api.deleteForumThread({ id })}
                        onDeleted={() => void navigate(categoryPath)}
                    />
                    <ApiFeedback error={error} />
                </div>
            )}
            {editing && canEdit && (
                <ForumForm
                    key={`${id}:${is_locked}`}
                    label="Guardar hilo"
                    onSave={async (data) => {
                        const nextTitle = UiUtils.readFormValue(data, "title").trim();
                        const nextCategory = UiUtils.readFormValue(data, "category_id");
                        const nextLocked = data.has("is_locked");
                        const changes = {
                            ...(nextTitle !== title && { title: nextTitle }),
                            ...(canModerate && nextLocked !== is_locked && { is_locked: nextLocked }),
                            ...(canModerate &&
                                nextCategory &&
                                nextCategory !== category_id && { category_id: nextCategory })
                        };
                        const response = Object.keys(changes).length
                            ? await executeApiRequest((api) => api.updateForumThread({ id, changes }))
                            : ({ success: true, data: thread } as const);
                        if (response.success) {
                            setReplyBlocked(response.data.is_locked);
                        }

                        return response;
                    }}
                    onSaved={() => {
                        setEditing(false);
                        refresh();
                    }}
                >
                    <label className="form-field">
                        Título
                        <input name="title" defaultValue={title} required />
                    </label>
                    {canModerate && structure?.success && (
                        <label className="form-field">
                            Categoría
                            <select name="category_id" defaultValue={category_id}>
                                {structure.data.groups.map(function renderGroup({ id: groupId, name: groupName }) {
                                    return (
                                        <optgroup key={groupId} label={groupName}>
                                            {structure.data.categories
                                                .filter(({ group_id }) => group_id === groupId)
                                                .map(function renderOption({ id: categoryId, name }) {
                                                    return (
                                                        <option key={categoryId} value={categoryId}>
                                                            {name}
                                                        </option>
                                                    );
                                                })}
                                        </optgroup>
                                    );
                                })}
                            </select>
                        </label>
                    )}
                    {canModerate && (
                        <label className="forum-lock-field">
                            <input name="is_locked" type="checkbox" defaultChecked={is_locked} />
                            Hilo cerrado
                        </label>
                    )}
                </ForumForm>
            )}
            {!posts && <p role="status">Cargando mensajes…</p>}
            {posts?.success === false && <ApiFeedback error={posts.error} />}
            {posts?.success && (
                <>
                    {posts.data.data.map(function renderPost({
                        id: postId,
                        user_id,
                        author,
                        content,
                        created_at,
                        updated_at,
                        is_initial
                    }) {
                        const canEditPost = canModerate || (user_id !== null && user_id === user?.id);
                        return (
                            <article className="forum-panel" key={postId}>
                                <header className="forum-post-meta">
                                    <strong>{author?.username ?? "Autor eliminado"}</strong>
                                    <time dateTime={created_at}>{new Date(created_at).toLocaleString("es")}</time>
                                    {updated_at && (
                                        <time dateTime={updated_at}>
                                            Editado {new Date(updated_at).toLocaleString("es")}
                                        </time>
                                    )}
                                </header>
                                {editingPost === postId && canEditPost ? (
                                    <ForumForm
                                        label="Guardar mensaje"
                                        imagePost={async () => ({ success: true, data: { id: postId } })}
                                        onSave={(data) => {
                                            const nextContent = UiUtils.readFormValue(data, "content");
                                            return executeApiRequest(function saveRecord(api) {
                                                return api.updateForumPost({
                                                    id: postId,
                                                    changes: { content: nextContent }
                                                });
                                            });
                                        }}
                                        onSaved={() => {
                                            setEditingPost(null);
                                            refreshThread();
                                        }}
                                    >
                                        <ForumMessageEditor label="Mensaje" rows={5} defaultValue={content} />
                                        <button
                                            className="form-action-secondary"
                                            type="button"
                                            onClick={() => setEditingPost(null)}
                                        >
                                            Cancelar
                                        </button>
                                    </ForumForm>
                                ) : (
                                    <>
                                        <div className="forum-post-content">
                                            <ForumMessageContent content={content} postId={postId} />
                                        </div>
                                        {canEditPost && (
                                            <div className="forum-toolbar forum-actions">
                                                <button
                                                    className="form-action-secondary"
                                                    onClick={() => setEditingPost(postId)}
                                                >
                                                    Editar mensaje
                                                </button>
                                                {!is_initial && (
                                                    <ForumDelete
                                                        label="Eliminar respuesta"
                                                        confirmation="¿Eliminar esta respuesta?"
                                                        request={(api) => api.deleteForumPost({ id: postId })}
                                                        onDeleted={refreshThread}
                                                    />
                                                )}
                                            </div>
                                        )}
                                    </>
                                )}
                                <ForumPostImages
                                    key={`${postId}:${imageRevision}`}
                                    postId={postId}
                                    canModerate={canModerate}
                                    isEditing={editingPost === postId && canEditPost}
                                    content={content}
                                />
                            </article>
                        );
                    })}
                    <ForumPagination
                        page={posts.data.page}
                        total={posts.data.total}
                        limit={posts.data.limit}
                        onPage={setPage}
                    />
                </>
            )}
            {(!locked || draft) && (
                <ForumForm
                    label="Publicar respuesta"
                    onSave={reply}
                    imagePost={async ({ id: postId }) => ({ success: true, data: { id: postId } })}
                    disabled={locked}
                    onSaved={() => {
                        setDraft("");
                        refreshThread();
                    }}
                >
                    {locked ? (
                        <label className="form-field">
                            Borrador
                            <textarea
                                name="content"
                                rows={5}
                                readOnly
                                value={ForumMessageUtils.readMarkdown(draft) ?? draft}
                            />
                        </label>
                    ) : (
                        <ForumMessageEditor label="Respuesta" rows={5} value={draft} onChange={setDraft} />
                    )}
                </ForumForm>
            )}
        </div>
    );
}
