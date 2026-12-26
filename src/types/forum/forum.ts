import type { ReactNode } from "react";
import type { ApiResponse } from "../api/api-response";
import type { ApiOperation } from "../operation/operation-context";

export type ForumGroup = { id: string; name: string; position: number };
export type ForumCategory = {
    id: string;
    group_id: string;
    name: string;
    description: string | null;
    position: number;
    admin_only_threads: boolean;
};
export type ForumAuthor = { id: string; username: string };
export type ForumThread = {
    id: string;
    category_id: string;
    title: string;
    is_locked: boolean;
    author: ForumAuthor | null;
    created_at: string | null;
    last_activity_at: string | null;
    post_count: number;
};
export type ForumPost = {
    id: string;
    thread_id: string;
    user_id: string | null;
    content: string;
    is_initial: boolean;
    created_at: string;
    updated_at: string | null;
    author: ForumAuthor | null;
};
/** Paginated forum records with the server-selected page size and total count */
export type ForumPageResult<T> = { data: T[]; total: number; page: number; limit: number };
export type ForumSort = "latest_activity" | "created_at";
export type ForumThreadSearch = { page: number; search?: string };
export type ForumThreadQuery = ForumThreadSearch & { category_id: string; sort: ForumSort; limit?: number };
export type ForumPostQuery = { thread_id: string; page: number; limit?: number };
export type ForumGroupInput = Omit<ForumGroup, "id">;
export type ForumCategoryInput = Omit<ForumCategory, "id">;
export type ForumThreadInput = Pick<ForumThread, "category_id" | "title"> & Pick<ForumPost, "content">;
export type ForumThreadChanges = Partial<Pick<ForumThread, "category_id" | "title" | "is_locked">>;
export type ForumPostInput = Pick<ForumPost, "thread_id" | "content">;
export type ForumId = Pick<ForumGroup, "id">;
/** Record identifier paired with the fields of a partial update */
export type ForumUpdate<T> = ForumId & { changes: T };
/** Forum groups and categories loaded together for navigation and administration */
export type ForumStructure = { groups: ForumGroup[]; categories: ForumCategory[] };
type ForumBreadcrumbItem = { readonly label: string; readonly path?: string };
export type ForumBreadcrumbProps = { readonly items?: readonly ForumBreadcrumbItem[] };
export type ForumCategoryRowProps = {
    readonly category: ForumCategory;
    readonly canManage: boolean;
    readonly refresh: () => void;
};
export type ForumThreadRowProps = {
    readonly thread: ForumThread;
    readonly canManage: boolean;
    readonly onChanged: () => void;
    readonly onDeleted: () => void;
};
export type ForumModerationProps = {
    readonly restricted: boolean;
    readonly toggleLabel: string;
    readonly toggle: ApiOperation<unknown>;
    readonly onChanged: () => void;
    readonly deletion: ForumDeleteProps;
};
export type ForumGroupPanelProps = {
    readonly group: ForumGroup;
    readonly categories: readonly ForumCategory[];
    readonly canManage: boolean;
    readonly refresh: () => void;
};
export type ForumLocationProps = { readonly id: string };
export type ForumFormProps<T = unknown> = {
    readonly children: ReactNode;
    readonly label: string;
    readonly onSave: (data: FormData) => Promise<ApiResponse<T>>;
    readonly imagePost?: (saved: T) => Promise<ApiResponse<ForumId>>;
    readonly onSaved?: () => void;
    readonly disabled?: boolean;
};
export type ForumDeleteProps = {
    readonly label: string;
    readonly confirmation: string;
    readonly request: ApiOperation<ForumId>;
    readonly onDeleted: () => void;
    readonly iconOnly?: boolean;
    readonly disabled?: boolean;
};
export type ForumCategoryFieldsProps = {
    readonly category?: ForumCategory;
    readonly prefix?: string;
};
export type ForumCategoryFormProps = {
    readonly category: ForumCategory;
    readonly groups: readonly ForumGroup[];
    readonly onCategorySaved: () => void;
};
export type ForumGroupFormProps = {
    readonly group?: ForumGroup;
    readonly onChanged: () => void;
    readonly onSaved: () => void;
};
export type ForumStructureFormProps = ForumCategoryFormProps | ForumGroupFormProps;
export type ForumComposerProps = {
    readonly categoryId: string;
    readonly canManage: boolean;
    readonly refresh: () => void;
};
export type ForumPaginationProps = {
    readonly page: number;
    readonly total: number;
    readonly limit: number;
    readonly onPage: (page: number) => void;
};
/** Request result tied to its loader and authenticated account to avoid displaying stale data */
export type ForumResource<T> = { request: ApiOperation<T>; userId: string | undefined; result: ApiResponse<T> };
