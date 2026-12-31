import { createElement, Fragment, lazy, Suspense, type ReactNode } from "react";
import type { ForumMessageContentProps } from "../types/forum/forum-message";
import ForumImageUtils from "../utils/forum-image-utils";
import ForumInlineImages from "./forum-inline-images";
import ForumMessageUtils from "../utils/forum-message-utils";

const ForumMarkdown = lazy(() => import("./forum-markdown"));

export default function ForumMessageContent(props: ForumMessageContentProps) {
    const { content, postId } = props;
    const source = content.replaceAll("&#91;image:", "[image:");
    const references = ForumImageUtils.references(source);
    if (references.length) {
        const parts: ReactNode[] = [];
        const prefix = source.startsWith("[rich]") ? "[rich]" : "";
        const markdownPrefix = source.startsWith("[markdown]") ? "[markdown]" : "";
        let remaining = source.slice((prefix || markdownPrefix).length);
        let index = 0;
        while (remaining.length) {
            const next = ForumImageUtils.references(remaining)[0];
            if (!next) {
                parts.push(<ForumMessageContent key={index} content={prefix + markdownPrefix + remaining} />);
                break;
            }

            const offset = remaining.indexOf(next.token);
            if (offset > 0) {
                parts.push(
                    <ForumMessageContent key={index++} content={prefix + markdownPrefix + remaining.slice(0, offset)} />
                );
            }

            const group = [next];
            remaining = remaining.slice(offset + next.token.length);
            let adjacent = ForumImageUtils.references(remaining)[0];
            while (adjacent && remaining.slice(0, remaining.indexOf(adjacent.token)).trim() === "") {
                group.push(adjacent);
                remaining = remaining.slice(remaining.indexOf(adjacent.token) + adjacent.token.length);
                adjacent = ForumImageUtils.references(remaining)[0];
            }

            if (postId) {
                parts.push(
                    <ForumInlineImages
                        key={index++}
                        postId={postId}
                        images={group.filter(({ userId }) => userId !== "pending")}
                    />
                );
            }
        }

        return <>{parts}</>;
    }

    const markdown = ForumMessageUtils.readMarkdown(content);
    if (markdown !== undefined) {
        return (
            <Suspense fallback={null}>
                <ForumMarkdown content={markdown} />
            </Suspense>
        );
    }

    return ForumMessageUtils.read(content).map(function renderSegment({ text, tags, href }, index) {
        const segment = tags.reduceRight<ReactNode>((child, tag) => createElement(tag, null, child), text);
        return href ? (
            <a key={index} href={href} target="_blank" rel="noopener noreferrer">
                {segment}
            </a>
        ) : (
            <Fragment key={index}>{segment}</Fragment>
        );
    });
}
