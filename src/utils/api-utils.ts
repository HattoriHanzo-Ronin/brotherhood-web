import type { CvzClanMember, CreateCvzClanMember, UpdateCvzClanMember } from "../types/users/cvz-clan-member";
import type { ForumImage, ForumImageRequest, ForumImageUpload } from "../types/forum/forum-image";
import type {
    ForumGroup,
    ForumCategory,
    ForumThread,
    ForumPost,
    ForumPageResult,
    ForumThreadQuery,
    ForumPostQuery,
    ForumGroupInput,
    ForumCategoryInput,
    ForumThreadInput,
    ForumPostInput,
    ForumThreadChanges,
    ForumUpdate,
    ForumId
} from "../types/forum/forum";
import type { GameEvent, CreateEventRequest, UpdateEventRequest } from "../types/events/event";
import type {
    SquadCat,
    SquadCatIdRequest,
    SquadCatSkinIdRequest,
    CreateSquadCatRequest,
    UpdateSquadCatRequest,
    SaveSquadCatImageRequest,
    SquadCatSkin,
    CreateSquadCatSkinRequest,
    UpdateSquadCatSkinRequest,
    SaveSquadCatSkinImageRequest
} from "../types/squad-cats/squad-cat";
import type { ApiErrorResponse, ApiResponse } from "../types/api/api-response";
import type { ChangePasswordRequest, LoginRequest, SessionResponse, SessionUser } from "../types/auth/session";
import type {
    Character,
    CharacterListItem,
    CreateCharacterRequest,
    UpdateCharacterRequest,
    SaveCharacterImageRequest,
    InteractionResponse,
    UpdateInteractionRequest
} from "../types/cat-vs-zombies/character";
import type { CreateGiftRequest, Gift, GiftsResponse, UpdateGiftRequest } from "../types/cat-vs-zombies/gift";
import type { CachedLogPageRequest } from "../types/logs/cached-log-page-request";
import type { LogPage } from "../types/logs/log-record";
import type {
    SocketChannel,
    SocketConnection,
    SocketMessage,
    SocketSession,
    SocketSignal,
    SocketStartOptions,
    SocketSubscription
} from "../types/socket/socket-session";
import type { ApiRequest, ApiRequestOptions, BinaryApiRequest, EmptyApiRequest } from "../types/api/api-request";
import type {
    CreateUserRequest,
    UpdateUsernameRequest,
    UpdateUserRequest,
    UserRecord,
    UsersResponse
} from "../types/users/user-record";

/**
 * Browser client for HTTP requests and WebSocket notifications
 *
 * @author HattoriHanzo-Ronin
 */
export default class ApiUtils {
    private static readonly REQUEST_TIMEOUT_MS = 10000;
    private static readonly IMAGE_TIMEOUT_MS = 60000;
    private static readonly RETRY_START_MS = 1000;
    private static readonly RETRY_LIMIT_MS = 15000;
    private static readonly RENEWAL_MARGIN_MS = 5000;
    private static readonly SUBSCRIPTION_TIMEOUT_MS = 30000;
    private static readonly MIN_RENEWAL_DELAY_MS = 250;
    private static readonly MAX_TIMER_DELAY_MS = 2_147_483_647;

    private readonly send: typeof fetch;
    private readonly subscriptions = new Set<SocketSubscription>();
    private channel: SocketChannel | null = null;

    constructor(send: typeof fetch = globalThis.fetch.bind(globalThis)) {
        this.send = send;
    }

    /**
     * Returns images attached to a forum post
     *
     * @param {string} params.id Post identifier
     * @returns {Promise<ApiResponse<ForumImage[]>>} Post attachments
     */
    getForumImages({ id }: ForumId): Promise<ApiResponse<ForumImage[]>> {
        return this.request({ path: `/forum-posts/${encodeURIComponent(id)}/images` });
    }

    /**
     * Uploads an image to a forum post
     *
     * @param {string} params.id Post identifier
     * @param {File} params.file JPEG, PNG or WebP file
     * @returns {Promise<ApiResponse<ForumImage>>} Saved attachment
     */
    uploadForumImage({ id, file }: ForumImageUpload): Promise<ApiResponse<ForumImage>> {
        return this.request({ path: `/forum-posts/${encodeURIComponent(id)}/images`, method: "POST", file });
    }

    /**
     * Returns a forum attachment
     *
     * @param {string} params.id Post identifier
     * @param {string} params.userId Uploader identifier
     * @param {string} params.imageId Image identifier
     * @returns {Promise<ApiResponse<Blob>>} WebP image
     */
    getForumImage({ id, userId, imageId }: ForumImageRequest): Promise<ApiResponse<Blob>> {
        return this.request({
            path: `/forum-posts/${encodeURIComponent(id)}/images/${encodeURIComponent(userId)}/${encodeURIComponent(imageId)}`,
            binary: true
        });
    }

    /**
     * Deletes a forum attachment
     *
     * @param {string} params.id Post identifier
     * @param {string} params.userId Uploader identifier
     * @param {string} params.imageId Image identifier
     * @returns {Promise<ApiResponse<void>>} Deletion result
     */
    deleteForumImage({ id, userId, imageId }: ForumImageRequest): Promise<ApiResponse<void>> {
        return this.request({
            path: `/forum-posts/${encodeURIComponent(id)}/images/${encodeURIComponent(userId)}/${encodeURIComponent(imageId)}`,
            method: "DELETE",
            empty: true
        });
    }

    /**
     * Returns forum groups
     *
     * @returns {Promise<ApiResponse<ForumGroup[]>>} API response
     */
    getForumGroups(): Promise<ApiResponse<ForumGroup[]>> {
        return this.request({ path: "/forum-groups" });
    }

    /**
     * Creates a forum group
     *
     * @param {ForumGroupInput} body Complete group creation fields
     * @returns {Promise<ApiResponse<ForumGroup>>} API response
     */
    createForumGroup(body: ForumGroupInput): Promise<ApiResponse<ForumGroup>> {
        return this.request({ path: "/forum-groups", method: "POST", body });
    }

    /**
     * Updates a forum group
     *
     * @param {string} params.id Group identifier
     * @param {Partial<ForumGroupInput>} params.changes Editable group fields
     * @returns {Promise<ApiResponse<ForumGroup>>} API response
     */
    updateForumGroup({ id, changes }: ForumUpdate<Partial<ForumGroupInput>>): Promise<ApiResponse<ForumGroup>> {
        return this.request({ path: `/forum-groups/${encodeURIComponent(id)}`, method: "PATCH", body: changes });
    }

    /**
     * Deletes a forum group
     *
     * @param {string} params.id Group identifier
     * @returns {Promise<ApiResponse<ForumId>>} API response
     */
    deleteForumGroup({ id }: ForumId): Promise<ApiResponse<ForumId>> {
        return this.request({ path: `/forum-groups/${encodeURIComponent(id)}`, method: "DELETE" });
    }

    /**
     * Returns forum categories
     *
     * @returns {Promise<ApiResponse<ForumCategory[]>>} API response
     */
    getForumCategories(): Promise<ApiResponse<ForumCategory[]>> {
        return this.request({ path: "/forum-categories" });
    }

    /**
     * Creates a forum category
     *
     * @param {ForumCategoryInput} body Complete category creation fields
     * @returns {Promise<ApiResponse<ForumCategory>>} API response
     */
    createForumCategory(body: ForumCategoryInput): Promise<ApiResponse<ForumCategory>> {
        return this.request({ path: "/forum-categories", method: "POST", body });
    }

    /**
     * Updates a forum category
     *
     * @param {string} params.id Category identifier
     * @param {Partial<ForumCategoryInput>} params.changes Editable category fields
     * @returns {Promise<ApiResponse<ForumCategory>>} API response
     */
    updateForumCategory({
        id,
        changes
    }: ForumUpdate<Partial<ForumCategoryInput>>): Promise<ApiResponse<ForumCategory>> {
        return this.request({ path: `/forum-categories/${encodeURIComponent(id)}`, method: "PATCH", body: changes });
    }

    /**
     * Deletes a forum category
     *
     * @param {string} params.id Category identifier
     * @returns {Promise<ApiResponse<ForumId>>} API response
     */
    deleteForumCategory({ id }: ForumId): Promise<ApiResponse<ForumId>> {
        return this.request({ path: `/forum-categories/${encodeURIComponent(id)}`, method: "DELETE" });
    }

    /**
     * Returns a forum thread
     *
     * @param {string} params.id Thread identifier
     * @returns {Promise<ApiResponse<ForumThread>>} API response
     */
    getForumThread({ id }: ForumId): Promise<ApiResponse<ForumThread>> {
        return this.request({ path: `/forum-threads/${encodeURIComponent(id)}` });
    }

    /**
     * Creates a forum thread
     *
     * @param {ForumThreadInput} body Complete thread creation fields
     * @returns {Promise<ApiResponse<ForumThread>>} API response
     */
    createForumThread(body: ForumThreadInput): Promise<ApiResponse<ForumThread>> {
        return this.request({ path: "/forum-threads", method: "POST", body });
    }

    /**
     * Updates a forum thread
     *
     * @param {string} params.id Thread identifier
     * @param {ForumThreadChanges} params.changes Editable thread fields
     * @returns {Promise<ApiResponse<ForumThread>>} API response
     */
    updateForumThread({ id, changes }: ForumUpdate<ForumThreadChanges>): Promise<ApiResponse<ForumThread>> {
        return this.request({ path: `/forum-threads/${encodeURIComponent(id)}`, method: "PATCH", body: changes });
    }

    /**
     * Deletes a forum thread
     *
     * @param {string} params.id Thread identifier
     * @returns {Promise<ApiResponse<ForumId>>} API response
     */
    deleteForumThread({ id }: ForumId): Promise<ApiResponse<ForumId>> {
        return this.request({ path: `/forum-threads/${encodeURIComponent(id)}`, method: "DELETE" });
    }

    /**
     * Creates a forum post
     *
     * @param {ForumPostInput} body Complete post creation fields
     * @returns {Promise<ApiResponse<ForumPost>>} API response
     */
    createForumPost(body: ForumPostInput): Promise<ApiResponse<ForumPost>> {
        return this.request({ path: "/forum-posts", method: "POST", body });
    }

    /**
     * Updates a forum post
     *
     * @param {string} params.id Post identifier
     * @param {Pick<ForumPost, "content">} params.changes Editable post content
     * @returns {Promise<ApiResponse<ForumPost>>} API response
     */
    updateForumPost({ id, changes }: ForumUpdate<Pick<ForumPost, "content">>): Promise<ApiResponse<ForumPost>> {
        return this.request({ path: `/forum-posts/${encodeURIComponent(id)}`, method: "PATCH", body: changes });
    }

    /**
     * Deletes a forum post
     *
     * @param {string} params.id Post identifier
     * @returns {Promise<ApiResponse<ForumId>>} API response
     */
    deleteForumPost({ id }: ForumId): Promise<ApiResponse<ForumId>> {
        return this.request({ path: `/forum-posts/${encodeURIComponent(id)}`, method: "DELETE" });
    }

    /**
     * Returns a page of forum threads
     *
     * @param {string} params.category_id Category identifier
     * @param {number} params.page Page number
     * @param {ForumSort} params.sort Thread ordering
     * @param {string} [params.search] Partial thread title
     * @param {number} [params.limit] Page size
     * @returns {Promise<ApiResponse<ForumPageResult<ForumThread>>>} API response
     */
    listForumThreads({
        category_id,
        page,
        sort,
        search,
        limit
    }: ForumThreadQuery): Promise<ApiResponse<ForumPageResult<ForumThread>>> {
        const query = new URLSearchParams({ category_id, page: String(page), sort });
        if (search) {
            query.set("search", search);
        }

        if (limit !== undefined) {
            query.set("limit", String(limit));
        }

        return this.request({ path: `/forum-threads?${query}` });
    }

    /**
     * Returns a page of forum posts
     *
     * @param {string} params.thread_id Thread identifier
     * @param {number} params.page Page number
     * @param {number} [params.limit] Page size
     * @returns {Promise<ApiResponse<ForumPageResult<ForumPost>>>} API response
     */
    listForumPosts({ thread_id, page, limit }: ForumPostQuery): Promise<ApiResponse<ForumPageResult<ForumPost>>> {
        const query = new URLSearchParams({ thread_id, page: String(page) });
        if (limit !== undefined) {
            query.set("limit", String(limit));
        }

        return this.request({ path: `/forum-posts?${query}` });
    }

    /**
     * Returns events available for administration
     * @returns {Promise<ApiResponse<GameEvent[]>>} All events
     */
    getEvents(): Promise<ApiResponse<GameEvent[]>> {
        return this.request({ path: "/cvz-events" });
    }

    /**
     * Creates an event
     * @param {string} params.name Event name
     * @param {string} params.start_date Inclusive initial date
     * @param {string} params.end_date Inclusive final date
     * @returns {Promise<ApiResponse<GameEvent>>} Created event
     */
    createEvent(params: CreateEventRequest): Promise<ApiResponse<GameEvent>> {
        return this.request({ path: "/cvz-events", method: "POST", body: params });
    }

    /**
     * Updates an event
     * @param {string} params.id Event identifier
     * @param {string} [params.name] Event name
     * @param {string} [params.start_date] Inclusive initial date
     * @param {string} [params.end_date] Inclusive final date
     * @returns {Promise<ApiResponse<GameEvent>>} Updated event
     */
    updateEvent({ id, ...body }: UpdateEventRequest): Promise<ApiResponse<GameEvent>> {
        return this.request({ path: `/cvz-events/${encodeURIComponent(id)}`, method: "PATCH", body });
    }

    /**
     * Returns the squad cats
     *
     * @returns {Promise<ApiResponse<SquadCat[]>>} Squad cats
     */
    getSquadCats(): Promise<ApiResponse<SquadCat[]>> {
        return this.request({ path: "/squad-cats" });
    }

    /**
     * Returns a squad cat image
     *
     * @param {string} params.id Cat identifier
     * @returns {Promise<ApiResponse<Blob>>} WebP image
     */
    getSquadCatImage({ id }: SquadCatIdRequest): Promise<ApiResponse<Blob>> {
        return this.request({ path: `/squad-cats/${encodeURIComponent(id)}/image`, binary: true });
    }

    /**
     * Returns a squad cat skin image
     *
     * @param {string} params.id Skin identifier
     * @returns {Promise<ApiResponse<Blob>>} WebP image
     */
    getSquadCatSkinImage({ id }: SquadCatSkinIdRequest): Promise<ApiResponse<Blob>> {
        return this.request({ path: `/squad-cat-skins/${encodeURIComponent(id)}/image`, binary: true });
    }

    /**
     * Creates a squad cat and its skills
     *
     * @param {string} params.name Name
     * @param {SquadCatRarity} params.rarity Rarity
     * @param {number} params.attack Attack
     * @param {number} params.attack_speed Attack speed
     * @param {number} params.critical_chance Critical chance
     * @param {number} params.attack_range Attack range
     * @param {string|null} [params.event_id] Associated event or no event
     * @param {SquadCatSkillInput[]} params.skills Skills
     * @returns {Promise<ApiResponse<SquadCat>>} Saved record
     */
    createSquadCat(params: CreateSquadCatRequest): Promise<ApiResponse<SquadCat>> {
        return this.request({ path: "/squad-cats", method: "POST", body: params });
    }

    /**
     * Updates a squad cat and its complete skills
     *
     * @param {string} params.id Cat identifier
     * @param {string} [params.name] Name
     * @param {SquadCatRarity} [params.rarity] Rarity
     * @param {number} [params.attack] Attack
     * @param {number} [params.attack_speed] Attack speed
     * @param {number} [params.critical_chance] Critical chance
     * @param {number} [params.attack_range] Attack range
     * @param {string|null} [params.event_id] Associated event; null removes it, omission preserves it
     * @param {SquadCatSkillInput[]} [params.skills] Skills
     * @returns {Promise<ApiResponse<SquadCat>>} Saved record
     */
    updateSquadCat({ id, ...body }: UpdateSquadCatRequest): Promise<ApiResponse<SquadCat>> {
        return this.request({ path: `/squad-cats/${encodeURIComponent(id)}`, method: "PATCH", body });
    }

    /**
     * Deletes a squad cat and its skills and skins
     *
     * @param {string} params.id Cat identifier
     * @returns {Promise<ApiResponse<SquadCatIdRequest>>} Deleted identifier
     */
    deleteSquadCat({ id }: SquadCatIdRequest): Promise<ApiResponse<SquadCatIdRequest>> {
        return this.request({ path: `/squad-cats/${encodeURIComponent(id)}`, method: "DELETE" });
    }

    /**
     * Updates a squad cat image
     *
     * @param {string} params.id Cat identifier
     * @param {File} params.file JPEG, PNG or WebP image
     * @returns {Promise<ApiResponse<void>>} Upload result
     */
    saveSquadCatImage({ id, file }: SaveSquadCatImageRequest): Promise<ApiResponse<void>> {
        return this.request({ path: `/squad-cats/${encodeURIComponent(id)}/image`, method: "PUT", file, empty: true });
    }

    /**
     * Creates a squad cat skin
     *
     * @param {string} params.cat_id Cat id
     * @param {string} params.name Name
     * @param {number} params.attack_percentage Attack percentage
     * @returns {Promise<ApiResponse<SquadCatSkin>>} Saved record
     */
    createSquadCatSkin(params: CreateSquadCatSkinRequest): Promise<ApiResponse<SquadCatSkin>> {
        return this.request({ path: "/squad-cat-skins", method: "POST", body: params });
    }

    /**
     * Updates a squad cat skin
     *
     * @param {string} params.id Skin identifier
     * @param {string} [params.name] Name
     * @param {number} [params.attack_percentage] Attack percentage
     * @returns {Promise<ApiResponse<SquadCatSkin>>} Saved record
     */
    updateSquadCatSkin({ id, ...body }: UpdateSquadCatSkinRequest): Promise<ApiResponse<SquadCatSkin>> {
        return this.request({ path: `/squad-cat-skins/${encodeURIComponent(id)}`, method: "PATCH", body });
    }

    /**
     * Deletes a squad cat skin
     *
     * @param {string} params.id Skin identifier
     * @returns {Promise<ApiResponse<SquadCatSkinIdRequest>>} Deleted identifier
     */
    deleteSquadCatSkin({ id }: SquadCatSkinIdRequest): Promise<ApiResponse<SquadCatSkinIdRequest>> {
        return this.request({ path: `/squad-cat-skins/${encodeURIComponent(id)}`, method: "DELETE" });
    }

    /**
     * Updates a squad cat skin image
     *
     * @param {string} params.id Skin identifier
     * @param {File} params.file JPEG, PNG or WebP image
     * @returns {Promise<ApiResponse<void>>} Upload result
     */
    saveSquadCatSkinImage({ id, file }: SaveSquadCatSkinImageRequest): Promise<ApiResponse<void>> {
        return this.request({
            path: `/squad-cat-skins/${encodeURIComponent(id)}/image`,
            method: "PUT",
            file,
            empty: true
        });
    }

    /**
     * Starts a session
     *
     * @param {string} params.username Account username
     * @param {string} params.password Account password
     * @returns {Promise<ApiResponse<SessionResponse>>} Authenticated user
     */
    login(body: LoginRequest): Promise<ApiResponse<SessionResponse>> {
        return this.request({ path: "/auth", method: "POST", body });
    }

    /**
     * Renews the browser session
     *
     * @returns {Promise<ApiResponse<SessionResponse>>} Authenticated user
     */
    refreshSession(): Promise<ApiResponse<SessionResponse>> {
        return this.request({ path: "/auth/refresh", method: "POST" });
    }

    /**
     * Revokes the browser session
     *
     * @returns {Promise<ApiResponse<void>>} Logout result
     */
    logout(): Promise<ApiResponse<void>> {
        return this.request({ path: "/auth", method: "DELETE", empty: true });
    }

    /**
     * Returns the users within the administrator's scope
     *
     * @returns {Promise<ApiResponse<UserRecord[]>>} Users available to the administrator
     */
    async getUsers(): Promise<ApiResponse<UserRecord[]>> {
        const response = await this.request<UsersResponse | UserRecord[]>({ path: "/users", credentials: "include" });
        if (!response.success) {
            return response;
        }

        if (Array.isArray(response.data)) {
            return { ...response, data: response.data };
        }

        return { ...response, data: response.data.data, version: response.data.version };
    }

    /**
     * Creates progression for an existing clan member
     *
     * @param {string} body.user_id Member identifier
     * @param {string} [body.experience_contributed] Contributed experience
     * @param {boolean} [body.is_officer] Whether the member is an officer
     * @param {number} [body.max_wave] Maximum wave
     * @param {string} [body.max_power] Maximum power
     * @returns {Promise<ApiResponse<CvzClanMember>>} Saved progression
     */
    createCvzClanMember(body: CreateCvzClanMember): Promise<ApiResponse<CvzClanMember>> {
        return this.request({ path: "/cvz-clan-members", method: "POST", body, credentials: "include" });
    }

    /**
     * Updates clan progression
     *
     * @param {string} params.user_id Member identifier
     * @param {UpdateCvzClanMember["changes"]} params.changes Editable progression
     * @returns {Promise<ApiResponse<CvzClanMember>>} Saved progression and server dates
     */
    updateCvzClanMember({ user_id, changes }: UpdateCvzClanMember): Promise<ApiResponse<CvzClanMember>> {
        return this.request({
            path: `/cvz-clan-members/${encodeURIComponent(user_id)}`,
            method: "PATCH",
            body: changes,
            credentials: "include"
        });
    }

    /**
     * Creates a user
     *
     * @param {string} params.username Account username
     * @param {string} params.password Initial password
     * @param {boolean} params.active Whether the account is active
     * @param {Role[]} [params.roles] Account roles
     * @param {Role[]} [params.scope] Administration scope
     * @param {string | null} [params.main_account_id] Main account identifier
     * @returns {Promise<ApiResponse<UserRecord>>} Created user
     */
    createUser(body: CreateUserRequest): Promise<ApiResponse<UserRecord>> {
        return this.request({ path: "/users", method: "POST", body });
    }

    /**
     * Updates a user
     *
     * @param {string} params.id User identifier
     * @param {string} [params.username] New username
     * @param {string} [params.password] New password
     * @param {boolean} [params.active] Whether the account is active
     * @param {Role[]} [params.roles] Account roles
     * @param {Role[]} [params.scope] Administration scope
     * @param {string | null} [params.main_account_id] Main account identifier or null to unlink
     * @returns {Promise<ApiResponse<UserRecord>>} Updated user
     */
    updateUser(body: UpdateUserRequest): Promise<ApiResponse<UserRecord>> {
        return this.request({ path: "/users", method: "PATCH", body });
    }

    /**
     * Deletes a user
     *
     * @param {string} params.id User identifier
     * @returns {Promise<ApiResponse<Pick<UserRecord, "id">>>} Deleted user identifier
     */
    deleteUser({ id }: Pick<UserRecord, "id">): Promise<ApiResponse<Pick<UserRecord, "id">>> {
        return this.request({
            path: `/users/${encodeURIComponent(id)}`,
            method: "DELETE"
        });
    }

    /**
     * Updates the current account's username
     *
     * @param {string} params.id User identifier
     * @param {string} params.username New username
     * @returns {Promise<ApiResponse<Pick<SessionUser, "username">>>} Updated username
     */
    updateUsername(body: UpdateUsernameRequest): Promise<ApiResponse<Pick<SessionUser, "username">>> {
        return this.request({ path: "/users", method: "PATCH", body });
    }

    /**
     * Updates the current account's password
     *
     * @param {string} params.currentPassword Current password
     * @param {string} params.newPassword New password
     * @returns {Promise<ApiResponse<void>>} Password update result
     */
    updatePassword(body: ChangePasswordRequest): Promise<ApiResponse<void>> {
        return this.request({ path: "/users/password", method: "PATCH", body, empty: true });
    }

    /**
     * Returns the town character catalog for CVZ accounts
     *
     * @returns {Promise<ApiResponse<CharacterListItem[]>>} Characters, gifts and the CVZ user's interaction dates
     */
    getCharacters(): Promise<ApiResponse<CharacterListItem[]>> {
        return this.request({ path: "/town-characters" });
    }

    /**
     * Creates a town character
     *
     * @param {string} params.name Character name
     * @param {string|null} [params.event_id] Associated event or no event
     * @param {CharacterGiftInput[]} params.gifts Gift identifiers and character-specific friendship points
     * @returns {Promise<ApiResponse<Character>>} Created character
     */
    createCharacter(body: CreateCharacterRequest): Promise<ApiResponse<Character>> {
        return this.request({ path: "/town-characters", method: "POST", body });
    }

    /**
     * Updates a town character
     *
     * @param {string} params.id Character identifier
     * @param {string} [params.name] New character name
     * @param {CharacterGiftInput[]} [params.gifts] Replacement gift identifiers and friendship points
     * @param {string|null} [params.event_id] Associated event; null removes it, omission preserves it
     * @returns {Promise<ApiResponse<Character>>} Updated character
     */
    updateCharacter({ id, ...body }: UpdateCharacterRequest): Promise<ApiResponse<Character>> {
        return this.request({
            path: `/town-characters/${encodeURIComponent(id)}`,
            method: "PATCH",
            body
        });
    }

    /**
     * Deletes a town character and its associated data
     *
     * @param {string} params.id Character identifier
     * @returns {Promise<ApiResponse<Pick<Character, "id">>>} Deleted character identifier
     */
    deleteCharacter({ id }: Pick<Character, "id">): Promise<ApiResponse<Pick<Character, "id">>> {
        return this.request({
            path: `/town-characters/${encodeURIComponent(id)}`,
            method: "DELETE"
        });
    }

    /**
     * Returns the shared gift catalog
     *
     * @returns {Promise<ApiResponse<Gift[]>>} Gifts and their snapshot version available to ADMIN and CVZ accounts
     */
    async getGifts(): Promise<ApiResponse<Gift[]>> {
        const result = await this.request<GiftsResponse>({ path: "/gifts" });
        if (!result.success) {
            return result;
        }

        const { version, data } = result.data;
        return { ...result, data, version };
    }

    /**
     * Creates a shared gift
     *
     * @param {string} params.name Gift name
     * @param {number | null} [params.gems] Gem cost
     * @param {number | null} [params.gold] Gold cost
     * @returns {Promise<ApiResponse<Gift>>} Created gift
     */
    createGift(body: CreateGiftRequest): Promise<ApiResponse<Gift>> {
        return this.request({ path: "/gifts", method: "POST", body });
    }

    /**
     * Updates a shared gift
     *
     * @param {string} params.id Gift identifier
     * @param {string} [params.name] Gift name
     * @param {number | null} [params.gems] Gem cost or null to clear it
     * @param {number | null} [params.gold] Gold cost or null to clear it
     * @returns {Promise<ApiResponse<Gift>>} Updated gift
     */
    updateGift({ id, ...body }: UpdateGiftRequest): Promise<ApiResponse<Gift>> {
        return this.request({ path: `/gifts/${encodeURIComponent(id)}`, method: "PATCH", body });
    }

    /**
     * Returns the public image of a town character
     *
     * @param {string} params.id Character identifier
     * @returns {Promise<ApiResponse<Blob>>} Stored image
     */
    getCharacterImage({ id }: Pick<Character, "id">): Promise<ApiResponse<Blob>> {
        return this.request({ path: `/town-characters/${encodeURIComponent(id)}/image`, binary: true });
    }

    /**
     * Saves an image for a town character
     *
     * @param {string} params.id Character identifier
     * @param {File} params.file JPEG, PNG or WebP image
     * @returns {Promise<ApiResponse<void>>} Image save result
     */
    saveCharacterImage({ id, file }: SaveCharacterImageRequest): Promise<ApiResponse<void>> {
        return this.request({
            path: `/town-characters/${encodeURIComponent(id)}/image`,
            method: "PUT",
            file,
            empty: true
        });
    }

    /**
     * Records an interaction for the current user
     *
     * @param {string} params.id Character identifier
     * @param {string} [params.last_gift_date] Gift date, required when the talk date is omitted
     * @param {string} [params.last_talk_date] Talk date, required when the gift date is omitted
     * @returns {Promise<ApiResponse<InteractionResponse>>} Updated interaction dates
     */
    updateInteraction({ id, ...body }: UpdateInteractionRequest): Promise<ApiResponse<InteractionResponse>> {
        return this.request({
            path: `/town-characters/${encodeURIComponent(id)}/interactions`,
            method: "PATCH",
            body
        });
    }

    /**
     * Returns the available log dates in UTC
     *
     * @returns {Promise<ApiResponse<string[]>>} Dates with available logs
     */
    getLogDates(): Promise<ApiResponse<string[]>> {
        return this.request({ path: "/logs" });
    }

    /**
     * Returns a page of logs
     *
     * @param {string} params.date Log date in UTC
     * @param {number} [params.page] Page number
     * @param {LogLevel} [params.level] Severity filter
     * @param {ApiSuccess<LogPage>} [params.cached] Cached response for conditional requests
     * @returns {Promise<ApiResponse<LogPage>>} Log records and pagination
     */
    getLogPage({ date, page, level, cached }: CachedLogPageRequest): Promise<ApiResponse<LogPage>> {
        const query = new URLSearchParams({ date });
        if (page !== undefined) {
            query.set("page", String(page));
        }

        if (level !== undefined) {
            query.set("level", level);
        }

        return this.request({ path: `/logs?${query}`, cached });
    }

    /**
     * Creates a session for a same-origin WebSocket connection
     *
     * @returns {Promise<ApiResponse<SocketSession>>} Session identifier and expiry
     */
    createSocketSession(): Promise<ApiResponse<SocketSession>> {
        return this.request({ path: "/socket-sessions", method: "POST" });
    }

    /**
     * Extends a subscribed WebSocket session
     *
     * @param {string} params.id WebSocket session identifier
     * @returns {Promise<ApiResponse<SocketSession>>} Renewed session
     */
    refreshSocketSession({ id }: Pick<SocketSession, "id">): Promise<ApiResponse<SocketSession>> {
        return this.request({
            path: `/socket-sessions/${encodeURIComponent(id)}/refresh`,
            method: "POST"
        });
    }

    /**
     * Opens the notification channel for the current account
     *
     * @param {SocketEntity[]} params.entities Entities to subscribe to
     * @param {SocketDependencies} params.dependencies API execution and session renewal callbacks
     * @returns {() => void} Closes the channel
     */
    startSocket({ entities, dependencies }: SocketStartOptions): () => void {
        const channel: SocketChannel = { entities, dependencies, retryDelay: ApiUtils.RETRY_START_MS };
        this.channel = channel;
        void this.connect(channel);

        return () => {
            if (this.channel === channel) {
                this.channel = null;
                this.disconnect(channel);
            }
        };
    }

    /**
     * Subscribes to changes for an entity
     *
     * @param {SocketEntity} params.entity Entity to observe
     * @param {(signal: SocketSignal) => void} params.notify Receives changes and synchronization signals
     * @returns {() => void} Removes the subscription
     */
    subscribeToSocket(subscription: SocketSubscription): () => void {
        this.subscriptions.add(subscription);
        const { entity, notify } = subscription;
        const channel = this.channel;
        if (channel?.connection?.subscribed && channel.entities.includes(entity)) {
            notify({ entity, sync: true });
        }

        return () => {
            this.subscriptions.delete(subscription);
        };
    }

    /** Extends the channel after an HTTP request renews the access cookie */
    syncSocketAuth(): void {
        const { channel } = this;
        const connection = channel?.connection;
        if (
            channel &&
            connection?.subscribed &&
            connection.revision !== channel.dependencies.getSessionVersion().revision
        ) {
            void this.extend(channel, connection);
        }
    }

    /** Opens the socket and waits for the server to acknowledge subscriptions */
    private async connect(channel: SocketChannel): Promise<void> {
        const response = await channel.dependencies.executeApiRequest(() => this.createSocketSession());
        if (this.channel !== channel) {
            if (response.success) {
                void this.closeSocketSession({ id: response.data.id });
            }

            return;
        }

        if (!response.success) {
            this.retry(channel);
            return;
        }

        const { id, expiresAt } = response.data;
        let socket: WebSocket;
        try {
            const url = new URL(`/events/${encodeURIComponent(id)}`, window.location.href);
            url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
            socket = new WebSocket(url);
        } catch {
            void this.closeSocketSession({ id });
            this.retry(channel);
            return;
        }

        const connection: SocketConnection = { id, socket, subscribed: false, extending: false };
        channel.connection = connection;
        socket.addEventListener("open", () => {
            if (this.isCurrent(channel, connection)) {
                socket.send(JSON.stringify({ entities: channel.entities }));
            }
        });
        socket.addEventListener("message", ({ data }) => this.receive(channel, connection, data));
        socket.addEventListener("close", () => {
            if (this.isCurrent(channel, connection)) {
                this.retry(channel);
            }
        });

        const timeout = Math.min(ApiUtils.SUBSCRIPTION_TIMEOUT_MS, Date.parse(expiresAt) - Date.now());
        this.schedule(channel, timeout, () => this.retry(channel));
    }

    /** Routes subscription acknowledgments and update notifications */
    private receive(channel: SocketChannel, connection: SocketConnection, message: unknown): void {
        if (!this.isCurrent(channel, connection) || typeof message !== "string") {
            return;
        }

        let event: SocketMessage;
        try {
            event = JSON.parse(message);
        } catch {
            return;
        }

        if ("subscribed" in event && connection.subscribed) {
            return;
        }

        if ("subscribed" in event) {
            clearTimeout(channel.timer);
            channel.retryDelay = ApiUtils.RETRY_START_MS;
            connection.subscribed = true;
            for (const entity of event.subscribed) {
                this.dispatch({ entity, sync: true });
            }

            void this.extend(channel, connection);
            return;
        }

        if (connection.subscribed && "entity" in event) {
            this.dispatch(event);
        }
    }

    /** Extends the socket session and schedules renewal against the latest auth revision */
    private async extend(channel: SocketChannel, connection: SocketConnection): Promise<void> {
        if (connection.extending || !this.isCurrent(channel, connection)) {
            return;
        }

        connection.extending = true;
        const { executeApiRequest, getSessionVersion } = channel.dependencies;
        const { revision } = getSessionVersion();
        const { id } = connection;
        const response = await executeApiRequest(() => this.refreshSocketSession({ id }));
        if (!this.isCurrent(channel, connection)) {
            return;
        }

        connection.extending = false;
        if (!response.success) {
            this.retry(channel);
            return;
        }

        connection.revision = revision;
        if (revision !== getSessionVersion().revision) {
            void this.extend(channel, connection);
            return;
        }

        const remaining = Date.parse(response.data.expiresAt) - Date.now();
        const margin = Math.min(ApiUtils.RENEWAL_MARGIN_MS, remaining / 3);
        this.schedule(
            channel,
            Math.max(ApiUtils.MIN_RENEWAL_DELAY_MS, remaining - margin),
            () => void this.renew(channel, connection)
        );
    }

    /** Renews authentication when another operation has yet to refresh it */
    private async renew(channel: SocketChannel, connection: SocketConnection): Promise<void> {
        const { getSessionVersion, renewAuth } = channel.dependencies;
        const version = getSessionVersion();
        if (connection.revision === version.revision) {
            const renewed = await renewAuth(version);
            if (!this.isCurrent(channel, connection)) {
                return;
            }

            if (!renewed.success) {
                this.retry(channel);
                return;
            }
        }

        void this.extend(channel, connection);
    }

    private retry(channel: SocketChannel): void {
        this.disconnect(channel);
        const { retryDelay } = channel;
        this.schedule(channel, retryDelay, () => void this.connect(channel));
        channel.retryDelay = Math.min(retryDelay * 2, ApiUtils.RETRY_LIMIT_MS);
    }

    private disconnect(channel: SocketChannel): void {
        clearTimeout(channel.timer);
        const { connection } = channel;
        channel.connection = undefined;
        if (!connection) {
            return;
        }

        const { id, socket, subscribed } = connection;
        socket.close();
        if (!subscribed) {
            void this.closeSocketSession({ id });
        }
    }

    private closeSocketSession({ id }: Pick<SocketSession, "id">): Promise<ApiResponse<void>> {
        return this.request({ path: `/socket-sessions/${encodeURIComponent(id)}`, method: "DELETE", empty: true });
    }

    private schedule(channel: SocketChannel, delay: number, run: () => void): void {
        clearTimeout(channel.timer);
        channel.timer = setTimeout(
            () => {
                if (this.channel === channel) {
                    run();
                }
            },
            Math.min(Math.max(0, delay), ApiUtils.MAX_TIMER_DELAY_MS)
        );
    }

    private isCurrent(channel: SocketChannel, connection: SocketConnection): boolean {
        return this.channel === channel && channel.connection === connection;
    }

    private dispatch(signal: SocketSignal): void {
        for (const { entity, notify } of this.subscriptions) {
            if (entity === signal.entity) {
                notify(signal);
            }
        }
    }

    /** Normalizes HTTP and network results for JSON, binary, and empty responses */
    private request(params: EmptyApiRequest): Promise<ApiResponse<void>>;
    private request(params: BinaryApiRequest): Promise<ApiResponse<Blob>>;
    private request<T>(params: ApiRequest<T>): Promise<ApiResponse<T>>;
    private async request<T>({
        path,
        method = "GET",
        body,
        empty = false,
        binary = false,
        cached,
        file,
        credentials = "same-origin"
    }: ApiRequestOptions<T>): Promise<ApiResponse<T | Blob | void>> {
        const requestHeaders = new Headers();
        if (body) {
            requestHeaders.set("Content-Type", "application/json");
        }

        if (file) {
            requestHeaders.set("Content-Type", file.type);
        }

        if (cached?.etag) {
            requestHeaders.set("If-None-Match", cached.etag);
        }

        const timeout = binary || file ? ApiUtils.IMAGE_TIMEOUT_MS : ApiUtils.REQUEST_TIMEOUT_MS;
        let response: Response;
        try {
            response = await this.send(path, {
                method,
                credentials,
                cache: "no-store",
                signal: AbortSignal.timeout(timeout),
                headers: requestHeaders,
                body: file ?? (body && JSON.stringify(body))
            });
        } catch {
            return { success: false, error: { code: "NETWORK_ERROR", message: "No se pudo conectar con la API." } };
        }

        const { status, ok, headers } = response;
        const version = headers.get("Data-Version") ?? undefined;
        const etag = headers.get("ETag") ?? undefined;
        if (status === 304 && cached) {
            return { ...cached, version: version ?? cached.version, etag: etag ?? cached.etag };
        }

        if (!ok) {
            const error: ApiErrorResponse = await response.json().catch(function fallback(): ApiErrorResponse {
                return { code: "HTTP_ERROR", message: "La API no pudo completar la solicitud." };
            });
            return { success: false, error: { ...error, status } };
        }

        if (empty) {
            return { success: true, data: undefined };
        }

        try {
            const data: T | Blob = binary ? await response.blob() : await response.json();
            return {
                success: true,
                data,
                ...(version !== undefined && { version }),
                ...(etag !== undefined && { etag })
            };
        } catch {
            return {
                success: false,
                error: { code: "RESPONSE_READ_ERROR", message: "No se pudo leer la respuesta de la API.", status }
            };
        }
    }
}
