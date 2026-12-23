<template>
    <div class="container" v-show="isShow" tabindex="0" ref="card" :aria-label="`Archived post ${post.original}`"
        aria-haspopup="menu" aria-keyshortcuts="Shift+F10">
        <FadeTransition>
            <div v-if="showInfo || !element" style="padding: 12px 16px">
                <div>
                    <a :href="post.original" target="_blank" rel="noopener noreferrer">
                        {{ post.original }}
                    </a>
                </div>
                <div v-if="status" class="status" role="status">
                    Status:
                    <FadeTransition>
                        <ProgressRing v-if="status === 'loading'" class="refresh-ring" aria-label="Loading post" />
                        <DismissCircle12Filled v-else-if="status === 'error'" class="error-icon" aria-label="Error"
                            role="img" />
                        <CheckmarkCircle12Filled v-else-if="status === 'success'" class="success-icon"
                            aria-label="Success" role="img" />
                    </FadeTransition>
                </div>
                <div>
                    <output v-if="error" class="error" role="alert">
                        {{ error }}
                    </output>
                </div>
                <div>Waybacks: {{ post.groupcount }}</div>
                <ListView class="post-list" role="list" aria-label="Archived snapshots">
                    <ListViewItem class="post-list-item" v-for="post in getList()" :key="post.timestamp"
                        :selected="post.selected" @click="switchPost(post)" tag="button"
                        :aria-pressed="post.selected || false"
                        :aria-label="`Select archived snapshot ${getTime(post.timestamp)}`">
                        <div>
                            <div>
                                <Time v-if="post.timestamp.length === 14" :title="post.timestamp"
                                    :date="getTime(post.timestamp)" />
                                <span v-else>{{ post.timestamp }}</span>
                            </div>
                            <div class="mime">{{ post.mimetype }}</div>
                        </div>
                        <a class="button icon-button" :href="post.wayback" target="_blank" rel="noopener noreferrer"
                            aria-label="Open this archived snapshot in Web Archive" @click.stop @keydown.stop>
                            <ExpandUpRight16Regular aria-hidden="true" />
                        </a>
                    </ListViewItem>
                </ListView>
            </div>
            <FadeTransition v-else>
                <component :is="container">
                    <NodeHost :element="element" />
                </component>
            </FadeTransition>
        </FadeTransition>
        <MenuFlyout :host="card!" :checker="checker">
            <MenuFlyoutItem :icon="ArrowClockwise16Regular" text="Refresh" @click="refresh" />
            <MenuFlyoutItem :icon="Copy16Regular" text="Copy URL" @click="copy" />
            <MenuFlyoutItem :icon="ArchiveArrowBack16Regular" text="Wayback" tag="a" :href="post.wayback"
                target="_blank" rel="noopener noreferrer" />
            <MenuFlyoutSubItem v-if="usersList.length || mediaList.length" :icon="Save16Regular" text="Save">
                <MenuFlyoutItem v-for="user in usersList" :icon="Person16Regular" :text="user.username" tag="a"
                    :title="user.avatar.url" :href="user.avatar.save" target="_blank" rel="noopener noreferrer"
                    :disabled="check.live && !user.avatar.live">
                    <span v-if="check.saved && isBoolean(user.avatar.saved)" class="status-icon" role="img"
                        :aria-label="user.avatar.saved ? 'Saved' : 'Not saved'">
                        <CheckmarkCircle12Filled v-if="user.avatar.saved" class="success-icon" />
                        <DismissCircle12Filled v-else-if="user.avatar.saved === false" class="error-icon" />
                    </span>
                </MenuFlyoutItem>
                <MenuFlyoutSeparator v-if="usersList.length && mediaList.length" />
                <MenuFlyoutItem v-for="media in mediaList" :icon="getMediaIcon(media.type)" :text="media.title" tag="a"
                    :title="media.url.url" :href="media.url.save" target="_blank" rel="noopener noreferrer"
                    :disabled="check.live && !media.url.live">
                    <span v-if="check.saved && isBoolean(media.url.saved)" class="status-icon" role="img"
                        :aria-label="media.url.saved ? 'Saved' : 'Not saved'">
                        <CheckmarkCircle12Filled v-if="media.url.saved" class="success-icon" />
                        <DismissCircle12Filled v-else-if="media.url.saved === false" class="error-icon" />
                    </span>
                </MenuFlyoutItem>
            </MenuFlyoutSubItem>
            <MenuFlyoutItem v-if="element" :icon="showInfo ? ContactCardGeneric16Regular : Info16Regular"
                :text="showInfo ? 'Tweet' : 'Message'" @click="showInfo = !showInfo" />
        </MenuFlyout>
    </div>
</template>

<script lang="ts" setup>
import "../types";
import { computed, defineAsyncComponent, onMounted, ref, shallowRef, useTemplateRef, type Component, type UnwrapRef } from "vue";
import { WaybackItem, SaveURL } from "../helpers/wayback";
import Time from "./Time.vue";
import NodeHost from "./NodeHost.vue";
import EmptyHost from "./Twitter/Fallback.vue";
import FadeTransition from "./FadeTransition.vue";
import MenuFlyout from "./MenuFlyout/MenuFlyout.vue";
import MenuFlyoutItem from "./MenuFlyout/MenuFlyoutItem.vue";
import MenuFlyoutSubItem from "./MenuFlyout/MenuFlyoutSubItem.vue";
import MenuFlyoutSeparator from "./MenuFlyout/MenuFlyoutSeparator.vue";
import ListView from "./ListView/ListView.vue";
import ListViewItem from "./ListView/ListViewItem.vue";
import ProgressRing from "./ProgressRing.vue";
import DismissCircle12Filled from "@fluentui/svg-icons/icons/dismiss_circle_12_filled.svg?component";
import CheckmarkCircle12Filled from "@fluentui/svg-icons/icons/checkmark_circle_12_filled.svg?component";
import ExpandUpRight16Regular from "@fluentui/svg-icons/icons/expand_up_right_16_regular.svg?component";
import ArrowClockwise16Regular from "@fluentui/svg-icons/icons/arrow_clockwise_16_regular.svg?component";
import ArchiveArrowBack16Regular from "@fluentui/svg-icons/icons/archive_arrow_back_16_regular.svg?component";
import Copy16Regular from "@fluentui/svg-icons/icons/copy_16_regular.svg?component";
import Save16Regular from "@fluentui/svg-icons/icons/save_16_regular.svg?component";
import Person16Regular from "@fluentui/svg-icons/icons/person_16_regular.svg?component";
import Image16Regular from "@fluentui/svg-icons/icons/image_16_regular.svg?component";
import Video16Regular from "@fluentui/svg-icons/icons/video_16_regular.svg?component";
import Gif16Regular from "@fluentui/svg-icons/icons/gif_16_regular.svg?component";
import Info16Regular from "@fluentui/svg-icons/icons/info_16_regular.svg?component";
import ContactCardGeneric16Regular from "@fluentui/svg-icons/icons/contact_card_generic_16_regular.svg?component";

const Twitter = defineAsyncComponent({
    loader: () => import("./Twitter/TwitterCard.vue"),
    loadingComponent: EmptyHost,
    delay: 83
});
const TwitterDesktop = defineAsyncComponent({
    loader: () => import("./Twitter/TwitterDesktop.vue"),
    loadingComponent: EmptyHost,
    delay: 83
});
const TwitterMobile = defineAsyncComponent({
    loader: () => import("./Twitter/TwitterMobile.vue"),
    loadingComponent: EmptyHost,
    delay: 83
});

export type PostType = {
    replies?: boolean,
    retweets?: boolean,
    quotes?: boolean,
    media?: boolean,
};

export type CheckType = {
    live?: boolean,
    saved?: boolean
};

const { post, type } = defineProps<{
    post: WaybackItem,
    type: PostType,
    check: CheckType
}>();

const card = useTemplateRef<HTMLElement>("card");
const element = ref<Node | null>(null);
const container = shallowRef<Component>(EmptyHost);
const showInfo = shallowRef<boolean>(true);
const status = shallowRef<"loading" | "success" | "error">();
const error = shallowRef<unknown>();

function changeUrl<T extends Element | null>(content: T) {
    if (content) {
        const hrefs = content.querySelectorAll("[href]");
        for (const href of hrefs) {
            const original = href.getAttribute("href");
            if (original?.startsWith("/web/")) {
                href.setAttribute("href", `https://web.archive.org${original}`);
            }
        }
    }
    return content;
}

function changeAvatar<T extends Element | null>(content: T) {
    if (content) {
        const srcs = content.querySelectorAll(".tweet-author-profile-image img[src]");
        for (const src of srcs) {
            const original = src.getAttribute("src");
            const match = original?.match(/abs\.twimg\.com\/sticky\/default_profile_images\/(.+)/);
            if (match) {
                src.setAttribute("src", `https://abs.twimg.com/sticky/default_profile_images/${match[1]}`);
            }
        }
    }
    return content;
}

function addLazyLoad<T extends Element>(content: T) {
    const medias: NodeListOf<HTMLImageElement | HTMLIFrameElement> = content.querySelectorAll("img, iframe, video, audio");
    for (const media of medias) {
        const src = media.src;
        if (src && !src.startsWith("data:")) {
            media.loading = "lazy";
        }
    }
    return content;
}

function getTime(timestamp: string) {
    const year = parseInt(timestamp.substring(0, 4));
    const month = parseInt(timestamp.substring(4, 6)) - 1;
    const day = parseInt(timestamp.substring(6, 8));
    const hour = parseInt(timestamp.substring(8, 10));
    const minute = parseInt(timestamp.substring(10, 12));
    const second = parseInt(timestamp.substring(12, 14));
    return new Date(Date.UTC(year, month, day, hour, minute, second));
}

const hasMedia = shallowRef<boolean>();
const isReply = shallowRef<boolean>();
const isRetweet = shallowRef<boolean>();
const isQuoted = shallowRef<boolean>();

const usersList = ref<{ username: string, avatar: SaveURL }[]>([]);
const mediaList = ref<{ type: string, title: string, url: SaveURL }[]>([]);

function getMediaIcon(type: string) {
    switch (type) {
        case "photo":
            return Image16Regular;
        case "video":
            return Video16Regular;
        case "animated_gif":
            return Gif16Regular;
    }
}

type twitter = {
    data: {
        created_at: string,
        referenced_tweets?: {
            type: string
        }[]
    },
    includes: {
        media?: {
            type: string,
            url: string,
            variants?: {
                bit_rate?: number,
                url: string
            }[]
        }[],
        users: {
            username: string,
            profile_image_url: string
        }[]
    }
}

function isTwitter(json: any): json is twitter {
    return "data" in json && "includes" in json;
}

async function getCardAsync({ wayback, mimetype }: { wayback: string, mimetype: string }) {
    usersList.value = [];
    mediaList.value = [];
    if (mimetype === "application/json") {
        const response = await fetch(wayback);
        if (!response.ok) { return false; }
        const html = await response.text();
        const document = new DOMParser().parseFromString(html, "text/html");
        const content = changeAvatar(changeUrl(document.getElementById("nonjsonview")));
        if (content) {
            container.value = Twitter;
            const json = document.querySelector("#jsonview pre")?.textContent;
            if (json) {
                try {
                    const post: twitter = JSON.parse(json);
                    if (isTwitter(post)) {
                        const { data, includes } = post;
                        const media = includes?.media;
                        hasMedia.value = !!media?.length;
                        if (data) {
                            isReply.value = !!data.referenced_tweets?.some(tweet => tweet.type === "replied_to");
                            isRetweet.value = !!data.referenced_tweets?.some(tweet => tweet.type === "retweeted");
                            isQuoted.value = !!data.referenced_tweets?.some(tweet => tweet.type === "quoted");
                            const dateString = data.created_at;
                            if (typeof dateString === "string") {
                                const date = new Date(dateString);
                                const parentDate = content.querySelector<HTMLAnchorElement>("#parentdate");
                                if (parentDate) {
                                    parentDate.innerText = date.toString();
                                    parentDate.href = wayback;
                                    parentDate.target = "_blank";
                                    parentDate.rel = "noopener noreferrer";
                                }
                            }
                        }
                        const users = includes?.users;
                        if (Array.isArray(users)) {
                            for (const item of users) {
                                const avatar: UnwrapRef<SaveURL> = new SaveURL(item.profile_image_url) as any;
                                usersList.value.push({
                                    username: item.username,
                                    avatar
                                });
                            }
                        }
                        if (Array.isArray(media)) {
                            let count = 0;
                            for (const item of media) {
                                switch (item.type) {
                                    case "photo":
                                        function changeUrl(url: string) {
                                            const index = url.lastIndexOf('.');
                                            return index === -1 ? url : `${url.substring(0, index)}?name=orig&format=${url.substring(index + 1)}`;
                                        }
                                        const url: UnwrapRef<SaveURL> = new SaveURL(changeUrl(item.url)) as any;
                                        mediaList.value.push({
                                            type: "photo",
                                            title: `Photo ${++count}`,
                                            url
                                        });
                                        break;
                                    case "video":
                                    case "animated_gif":
                                        const variants = item.variants;
                                        if (Array.isArray(variants)) {
                                            const variant = variants.sort((a, b) => (b.bit_rate || 0) - (a.bit_rate || 0))[0];
                                            if (variant) {
                                                const url: UnwrapRef<SaveURL> = new SaveURL(variant.url) as any;
                                                mediaList.value.push({
                                                    type: item.type,
                                                    title: `${item.type === "video" ? "Video" : "GIF"} ${++count}`,
                                                    url
                                                });
                                            }
                                        }
                                        break;
                                }
                            }
                        }
                    }
                    else {
                        type twitter_legacy = {
                            created_at: string,
                            extended_tweet?: {
                                extended_entities?: {
                                    media?: {
                                        media_url: string,
                                        type: string
                                    }[]
                                }
                            },
                            in_reply_to_status_id: number | null,
                            is_quote_status: boolean,
                            retweeted: boolean,
                            user: {
                                profile_image_url: string,
                                screen_name: string
                            }
                        }
                        const legacy: twitter_legacy = post;
                        const {
                            created_at,
                            extended_tweet,
                            in_reply_to_status_id,
                            is_quote_status,
                            retweeted,
                            user
                        } = legacy;
                        hasMedia.value = !!extended_tweet?.extended_entities?.media?.length;
                        isReply.value = !!in_reply_to_status_id;
                        isRetweet.value = retweeted;
                        isQuoted.value = is_quote_status;
                        if (typeof created_at === "string") {
                            const date = new Date(created_at);
                            const parentDate = content.querySelector<HTMLAnchorElement>("a#parentdate");
                            if (parentDate) {
                                parentDate.innerText = date.toString();
                                parentDate.href = wayback;
                                parentDate.target = "_blank";
                                parentDate.rel = "noopener noreferrer";
                            }
                        }
                        const avatar: UnwrapRef<SaveURL> = new SaveURL(user.profile_image_url) as any;
                        usersList.value.push({
                            username: user.screen_name,
                            avatar
                        });
                    }
                    const scripts = content.querySelectorAll<HTMLScriptElement>(".embedded-tweet-container script");
                    if (scripts) {
                        for (const script of scripts) {
                            const code = script.textContent;
                            if (code) {
                                const func = new Function("document", code);
                                func(document);
                                const id = code.match(/document\.getElementById\("(\w+)"\)/)?.[1];
                                if (id) {
                                    const anchor = content.querySelector<HTMLAnchorElement>(`a#${id}`);
                                    if (anchor) {
                                        anchor.target = "_blank";
                                        anchor.rel = "noopener noreferrer";
                                    }
                                }
                            }
                        }
                    }
                }
                catch { }
            }
            element.value = addLazyLoad(content);
            return true;
        }
    }
    else {
        const response = await fetch(wayback);
        if (!response.ok) { return false; }
        const html = await response.text();
        const document = new DOMParser().parseFromString(html, "text/html");
        const content = changeUrl(document.querySelector(".original-permalink-page"));
        if (content) {
            container.value = TwitterDesktop;
            hasMedia.value = !!content.querySelector(".AdaptiveMedia");
            element.value = addLazyLoad(content);
            return true;
        }
        else {
            const content = changeUrl(document.querySelector("main"));
            if (content) {
                container.value = TwitterMobile;
                hasMedia.value = !!content.querySelector("div[aria-label='Image']");
                element.value = addLazyLoad(content);
                return true;
            }
        }
    }
    return false;
}

function isBoolean(value?: boolean): value is boolean {
    return typeof value === "boolean";
}

function matches(expected: boolean | undefined, actual: boolean | undefined) {
    return expected === actual || !isBoolean(expected) || !isBoolean(actual);
}

const isShow = computed(() => {
    return matches(type.replies, isReply.value)
        && matches(type.retweets, isRetweet.value)
        && matches(type.quotes, isQuoted.value)
        && matches(type.media, hasMedia.value);
});

function copy() {
    return navigator.clipboard.writeText(post.original);
}

async function getTwitterPosts(post: WaybackItem) {
    const data = await post.fetch();
    if (Array.isArray(data)) {
        const result: WaybackItem[] = [];
        for (const item of data.slice(1)) {
            if (Array.isArray(item)) {
                const [original, mimetype, timestamp, groupcount] = item;
                const split = original.split('/').filter(x => !!x);
                if (split.length === 5 && !isNaN(+split.pop()!)) {
                    result.push(new WaybackItem(original, mimetype, timestamp, groupcount));
                }
            }
        }
        return result;
    }
}

const list = shallowRef<WaybackItem[]>();
function getList() {
    return list.value?.length ? list.value : [post];
}

async function refreshAsync() {
    if (post.groupcount > 1) {
        try {
            const data = await post.fetch();
            if (Array.isArray(data)) {
                const result = list.value = await getTwitterPosts(post);
                if (result?.length) {
                    const json = result.filter(x => x.mimetype === "application/json");
                    for (const item of json) {
                        try {
                            const { original, mimetype, timestamp } = item;
                            const wayback = `https://web.archive.org/web/${timestamp}if_/${original}`;
                            if (await getCardAsync({ wayback, mimetype })) {
                                post.timestamp = timestamp;
                                return item.selected = true;
                            }
                        }
                        catch { }
                    }
                    const html = result.filter(x => x.mimetype === "text/html");
                    for (const item of html) {
                        try {
                            const { original, mimetype, timestamp } = item;
                            const wayback = `https://web.archive.org/web/${timestamp}if_/${original}`;
                            if (await getCardAsync({ wayback, mimetype })) {
                                post.timestamp = timestamp;
                                return item.selected = true;
                            }
                        }
                        catch { }
                    }
                    return false;
                }
            }
        }
        catch { }
    }
    return getCardAsync(post);
}

async function refresh() {
    try {
        if (status.value === "loading") { return; }
        status.value = "loading";
        if (await refreshAsync()) {
            showInfo.value = false;
            status.value = "success";
        }
        else {
            status.value = "error";
        }
    }
    catch (err) {
        error.value = err;
        status.value = "error";
    }
}

async function switchPost(post: WaybackItem) {
    try {
        if (status.value === "loading" || post.selected || !list.value) { return; }
        status.value = "loading";
        if (await getCardAsync(post)) {
            showInfo.value = false;
            status.value = "success";
            list.value.forEach(x => x.selected = false);
            post.selected = true;
        }
        else {
            status.value = "error";
        }
    }
    catch (err) {
        error.value = err;
        status.value = "error";
    }
}

function checker(target: EventTarget | null) {
    return target instanceof HTMLDivElement && !getSelection()?.toString();
}

onMounted(refresh);
</script>

<style lang="scss" scoped>
@use "../styles/colors";
@use "../styles/wayback";

$menu-flyout-item-foreground: colors.$text-fill-color-primary;
$menu-flyout-item-foreground-pointer-over: colors.$text-fill-color-primary;
$menu-flyout-item-foreground-pressed: colors.$text-fill-color-primary;
$menu-flyout-item-foreground-disabled: colors.$text-fill-color-disabled;

@include wayback.wayback-font-face;

.container {
    flex: 1;
    font-family: Helvetica, Arial, sans-serif;
    display: flex;
    border: 1px solid colors.$card-stroke-color-default;
    border-radius: 12px;
    background: colors.$card-background-fill-color-default;
    flex-direction: column;
    justify-content: center;
    align-items: stretch;
    color: inherit;
    text-decoration: none;
    max-width: 100%;
    box-sizing: border-box;
    word-wrap: break-word;
    overflow: hidden;

    .status {
        display: flex;
        align-items: center;
        column-gap: 4px;

        .refresh-ring {
            width: 10px;
            height: 10px;
        }
    }

    .error-icon {
        fill: colors.$system-fill-color-critical;
    }

    .success-icon {
        fill: colors.$system-fill-color-success;
    }

    .menu-flyout-item .status-icon {
        margin-left: 12px;
    }

    .error {
        color: colors.$system-fill-color-critical;
        white-space: pre-wrap;
        word-wrap: break-word;
    }

    .post-list {
        display: flex;
        flex-direction: column;
        row-gap: 4px;

        .post-list-item {
            display: flex;
            justify-content: space-between;
            align-items: center;

            .mime {
                font-size: colors.$caption-text-block-font-size;
                color: colors.$text-fill-color-secondary;
            }

            .icon-button {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                padding: 7px;
            }
        }
    }

    a.menu-flyout-item {
        color: $menu-flyout-item-foreground;

        &[href]:not([aria-disabled="true"]) {
            &:hover {
                color: $menu-flyout-item-foreground-pointer-over;
            }

            &:active {
                color: $menu-flyout-item-foreground-pressed;
            }

            &:focus {
                color: $menu-flyout-item-foreground;
            }
        }

        &:not([href]),
        &[aria-disabled="true"] {
            color: $menu-flyout-item-foreground-disabled;
        }

        &:hover,
        &:active,
        &:focus {
            text-decoration: none;
        }
    }
}
</style>