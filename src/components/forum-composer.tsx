import { useRef } from "react";
import { useNavigate } from "react-router";
import NAVIGATION_ROUTES from "../config/navigation/navigation-routes";
import type { ForumComposerProps, ForumThread } from "../types/forum/forum";
import UiUtils from "../utils/ui-utils";
import ForumForm from "./forum-form";
import ForumMessageEditor from "./forum-message-editor";
import { useOperationContext } from "./operation-provider";

export default function ForumComposer(props: ForumComposerProps) {
    const { categoryId, canManage, refresh } = props;
    const created = useRef<ForumThread | null>(null);
    const { executeApiRequest } = useOperationContext();
    const navigate = useNavigate();

    async function publish(data: FormData) {
        const response = created.current
            ? ({ success: true, data: created.current } as const)
            : await executeApiRequest(function createThread(api) {
                  return api.createForumThread({
                      category_id: categoryId,
                      title: UiUtils.readFormValue(data, "title").trim(),
                      content: UiUtils.readFormValue(data, "content")
                  });
              });
        if (!response.success) {
            if (
                response.error.code === "FORUM_CATEGORY_ADMIN_ONLY" ||
                response.error.code === "FORUM_CATEGORY_NOT_FOUND"
            ) {
                refresh();
            }

            return response;
        }

        created.current = response.data;
        if (canManage && data.has("is_locked") && !response.data.is_locked) {
            return executeApiRequest(function lockThread(api) {
                return api.updateForumThread({ id: response.data.id, changes: { is_locked: true } });
            });
        }

        return response;
    }

    return (
        <ForumForm
            label="Publicar hilo"
            onSave={publish}
            imagePost={async ({ id }) => {
                const posts = await executeApiRequest((api) => api.listForumPosts({ thread_id: id, page: 1 }));
                if (!posts.success) {
                    return posts;
                }

                const initial = posts.data.data.find(({ is_initial }) => is_initial);
                return initial
                    ? { success: true, data: { id: initial.id } }
                    : {
                          success: false,
                          error: {
                              code: "FORUM_POST_NOT_FOUND",
                              message: "No se encontró el mensaje inicial para adjuntar las imágenes."
                          }
                      };
            }}
            onSaved={() => {
                if (created.current) {
                    void navigate(`${NAVIGATION_ROUTES.FORUM.path}/hilos/${encodeURIComponent(created.current.id)}`);
                }
            }}
        >
            <label className="form-field">
                Título
                <input name="title" required />
            </label>
            <ForumMessageEditor label="Mensaje inicial" rows={6} />
            {canManage && (
                <label className="forum-lock-field">
                    <input name="is_locked" type="checkbox" /> Cerrar hilo al publicarlo
                </label>
            )}
        </ForumForm>
    );
}
