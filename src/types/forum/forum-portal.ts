import type { ApiResponse } from "../api/api-response";
import type { ForumCategory, ForumPost, ForumThread } from "./forum";

export type ForumPortalEntry = {
    readonly thread: ForumThread;
    readonly post: ApiResponse<ForumPost | null>;
};

export type ForumPortalSection = {
    readonly category: ForumCategory;
    readonly entries: readonly ForumPortalEntry[];
};
