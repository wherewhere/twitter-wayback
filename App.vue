<template>
    <div class="stack-vertical" style="row-gap: 8px; align-items: stretch;">
        <header class="header">
            <form class="stack-horizontal" @submit.prevent="getPosts(username, tweet)">
                <input id="username" name="username" v-model="input" type="text" placeholder="wherewhere7"
                    autocomplete="on" aria-label="Twitter username" aria-describedby="username-hint" style="flex: 1;" />
                <button class="icon-button" title="Fetch" aria-label="Fetch archived posts" type="submit"
                    :disabled="!username || isLoading">
                    <ArrowRight16Regular aria-hidden="true" />
                </button>
                <button class="icon-button" title="Settings" aria-label="Open settings" type="button"
                    @click="openSettingsFlyout">
                    <Settings16Regular aria-hidden="true" />
                </button>
            </form>
        </header>
        <ContentDialog PrimaryButtonText="Save" CloseButtonText="Close" DefaultButton="Primary"
            aria-labelledby="settings" ref="dialog">
            <template #title>
                <h2 id="settings" class="unset">Settings</h2>
            </template>
            <div class="stack-vertical" style="row-gap: 0.3rem;">
                <SettingsCard>
                    <template #icon>
                        <Person20Regular />
                    </template>
                    <template #header>
                        <h3 id="settings-username" class="unset">Username</h3>
                    </template>
                    <template #description>
                        <span id="settings-username-description">
                            The Twitter username whose archived posts you want to view.
                        </span>
                    </template>
                    <input name="username" v-model="username" type="text" placeholder="wherewhere7" autocomplete="on"
                        aria-labelledby="settings-username" aria-describedby="settings-username-description" />
                </SettingsCard>
                <SettingsCard>
                    <template #icon>
                        <ContactCardGeneric16Regular />
                    </template>
                    <template #header>
                        <h3 id="settings-tweet" class="unset">Tweet ID</h3>
                    </template>
                    <template #description>
                        <span id="settings-tweet-description">
                            The ID of the tweet you want to view archived posts for.
                        </span>
                    </template>
                    <input name="tweet" v-model="tweet" type="text" placeholder="1939307051953664342"
                        aria-labelledby="settings-tweet" aria-describedby="settings-tweet-description" />
                </SettingsCard>
                <SettingsCard>
                    <template #icon>
                        <ArrowSort20Regular />
                    </template>
                    <template #header>
                        <h3 id="settings-sort" class="unset">Sort</h3>
                    </template>
                    <template #description>
                        <span id="settings-sort-description">Choose the order in which posts are displayed.</span>
                    </template>
                    <ComboBox name="sortOrder" v-model="sortOrder" aria-labelledby="settings-sort"
                        aria-describedby="settings-sort-description">
                        <ComboBoxItem value="oldest">Oldest to Newest</ComboBoxItem>
                        <ComboBoxItem value="newest">Newest to Oldest</ComboBoxItem>
                    </ComboBox>
                </SettingsCard>
                <SettingsExpander>
                    <template #icon>
                        <Calendar20Regular />
                    </template>
                    <template #header>
                        <h3 id="settings-date" class="unset">Date</h3>
                    </template>
                    <template #description>
                        Filter posts by date range.
                    </template>
                    <SettingsCard class="default-settings-expander-item">
                        <template #header>
                            <h4 id="settings-date-from" class="unset">From</h4>
                        </template>
                        <template #description>
                            <span id="settings-date-from-description">Filter posts starting from a specific date.</span>
                        </template>
                        <input name="fromDate" type="date" v-model="fromDate" aria-labelledby="settings-date-from"
                            aria-describedby="settings-date-from-description" />
                    </SettingsCard>
                    <SettingsCard class="default-settings-expander-item">
                        <template #header>
                            <h4 id="settings-date-to" class="unset">To</h4>
                        </template>
                        <template #description>
                            <span id="settings-date-to-description">Filter posts up to a specific date.</span>
                        </template>
                        <input name="toDate" type="date" v-model="toDate" aria-labelledby="settings-date-to"
                            aria-describedby="settings-date-to-description" />
                    </SettingsCard>
                </SettingsExpander>
                <SettingsExpander>
                    <template #icon>
                        <GroupList20Regular />
                    </template>
                    <template #header>
                        <h3 id="settings-type" class="unset">Type</h3>
                    </template>
                    <template #description>
                        <span
                            title="Include means only show posts of that type, Exclude means show all posts except those of that type, and Default means no filtering based on that type.">
                            Choose the type to display posts.
                        </span>
                    </template>
                    <SettingsCard class="default-settings-expander-item">
                        <template #header>
                            <h4 id="settings-type-replies" class="unset">Replies</h4>
                        </template>
                        <template #description>
                            <span id="settings-type-replies-description">Filter by reply status.</span>
                        </template>
                        <ComboBox name="replies" v-model="type.replies" aria-labelledby="settings-type-replies"
                            aria-describedby="settings-type-replies-description">
                            <ComboBoxItem :value="undefined">Default</ComboBoxItem>
                            <ComboBoxItem :value="true">Include</ComboBoxItem>
                            <ComboBoxItem :value="false">Exclude</ComboBoxItem>
                        </ComboBox>
                    </SettingsCard>
                    <SettingsCard class="default-settings-expander-item">
                        <template #header>
                            <h4 id="settings-type-retweets" class="unset">Retweets</h4>
                        </template>
                        <template #description>
                            <span id="settings-type-retweets-description">Filter by retweet status.</span>
                        </template>
                        <ComboBox name="retweets" v-model="type.retweets" aria-labelledby="settings-type-retweets"
                            aria-describedby="settings-type-retweets-description">
                            <ComboBoxItem :value="undefined">Default</ComboBoxItem>
                            <ComboBoxItem :value="true">Include</ComboBoxItem>
                            <ComboBoxItem :value="false">Exclude</ComboBoxItem>
                        </ComboBox>
                    </SettingsCard>
                    <SettingsCard class="default-settings-expander-item">
                        <template #header>
                            <h4 id="settings-type-quotes" class="unset">Quotes</h4>
                        </template>
                        <template #description>
                            <span id="settings-type-quotes-description">Filter by quoted status.</span>
                        </template>
                        <ComboBox name="quotes" v-model="type.quotes" aria-labelledby="settings-type-quotes"
                            aria-describedby="settings-type-quotes-description">
                            <ComboBoxItem :value="undefined">Default</ComboBoxItem>
                            <ComboBoxItem :value="true">Include</ComboBoxItem>
                            <ComboBoxItem :value="false">Exclude</ComboBoxItem>
                        </ComboBox>
                    </SettingsCard>
                    <SettingsCard class="default-settings-expander-item">
                        <template #header>
                            <h4 id="settings-type-media" class="unset">Media</h4>
                        </template>
                        <template #description>
                            <span id="settings-type-media-description">Filter by media status.</span>
                        </template>
                        <ComboBox name="media" v-model="type.media" aria-labelledby="settings-type-media"
                            aria-describedby="settings-type-media-description">
                            <ComboBoxItem :value="undefined">Default</ComboBoxItem>
                            <ComboBoxItem :value="true">Include</ComboBoxItem>
                            <ComboBoxItem :value="false">Exclude</ComboBoxItem>
                        </ComboBox>
                    </SettingsCard>
                </SettingsExpander>
                <SettingsExpander>
                    <template #icon>
                        <CheckmarkCircle20Regular />
                    </template>
                    <template #header>
                        <h3 id="settings-check" class="unset">Check</h3>
                    </template>
                    <template #description>
                        Check the availability and archival status of the media.
                    </template>
                    <SettingsCard class="default-settings-expander-item settings-nowarp">
                        <template #header>
                            <h4 id="settings-check-live" class="unset">Live</h4>
                        </template>
                        <template #description>
                            <span id="settings-check-live-description">
                                Check if the media is available on the web.
                            </span>
                        </template>
                        <ToggleSwitch class="right-aligned-compact-toggle-switch" v-model="check.live"
                            aria-labelledby="settings-check-live" aria-describedby="settings-check-live-description" />
                    </SettingsCard>
                    <SettingsCard class="default-settings-expander-item settings-nowarp">
                        <template #header>
                            <h4 id="settings-check-saved" class="unset">Saved</h4>
                        </template>
                        <template #description>
                            <span id="settings-check-saved-description">
                                Check if the media is saved by the Wayback Machine.
                            </span>
                        </template>
                        <ToggleSwitch class="right-aligned-compact-toggle-switch" v-model="check.saved"
                            aria-labelledby="settings-check-saved"
                            aria-describedby="settings-check-saved-description" />
                    </SettingsCard>
                </SettingsExpander>
            </div>
        </ContentDialog>
        <main style="container-type: inline-size;" :aria-busy="isLoading">
            <FadeTransition>
                <ProgressRing v-if="isLoading" class="refresh-ring" />
                <ListView v-else-if="posts.length" class="masonry"
                    :aria-label="`Archived ${count} posts for ${username}`">
                    <Post v-for="value in posts" :key="value.id.toString()" :post="value" :type="type" :check="check"
                        role="listitem" />
                </ListView>
                <output v-else-if="error" role="alert">
                    Error fetching posts:<br />
                    <span class="error">{{ error }}</span>
                </output>
                <label v-else id="username-hint">
                    Enter a Twitter username and click "Fetch" to load archived posts.
                </label>
            </FadeTransition>
        </main>
        <BackToTop />
    </div>
</template>

<script lang="ts" setup>
import "./types";
import type { PostType, CheckType } from "./components/Post.vue";
import { onMounted, ref, shallowRef, useTemplateRef, watch } from "vue";
import { useSeoMeta } from "@unhead/vue";
import { useAnalytics } from "./helpers/analytics";
import { name, description, keywords } from "./package.json";
import { getTwitterPost, getTwitterPosts, type WaybackItem } from "./helpers/wayback";
import { inputSchema, outputSchema } from "./helpers/schema";
import ContentDialog from "./components/ContentDialog.vue";
import SettingsCard from "./components/Settings/SettingsCard.vue";
import SettingsExpander from "./components/Settings/SettingsExpander.vue";
import ComboBox from "./components/ComboBox/ComboBox.vue";
import ComboBoxItem from "./components/ComboBox/ComboBoxItem.vue";
import ToggleSwitch from "./components/ToggleSwitch.vue";
import Post from "./components/Post.vue";
import BackToTop from "./components/BackToTop.vue";
import ProgressRing from "./components/ProgressRing.vue";
import FadeTransition from "./components/FadeTransition.vue";
import ListView from "./components/ListView/ListView.vue";
import ArrowRight16Regular from "@fluentui/svg-icons/icons/arrow_right_16_regular.svg?component";
import Settings16Regular from "@fluentui/svg-icons/icons/settings_16_regular.svg?component";
import Person20Regular from "@fluentui/svg-icons/icons/person_20_regular.svg?component";
import ContactCardGeneric16Regular from "@fluentui/svg-icons/icons/contact_card_generic_16_regular.svg?component";
import ArrowSort20Regular from "@fluentui/svg-icons/icons/arrow_sort_20_regular.svg?component";
import Calendar20Regular from "@fluentui/svg-icons/icons/calendar_ltr_20_regular.svg?component";
import GroupList20Regular from "@fluentui/svg-icons/icons/group_list_20_regular.svg?component";
import CheckmarkCircle20Regular from "@fluentui/svg-icons/icons/checkmark_circle_20_regular.svg?component";

const settingsFlyout = useTemplateRef("dialog");
async function openSettingsFlyout() {
    const result = await settingsFlyout.value!.showAsync();
    if (result === "Primary") {
        setSettings();
    }
}

const author = "wherewhere";
const meta = useSeoMeta({
    // Basic SEO
    title: name,
    description,
    author: author,

    // Open Graph
    ogTitle: name,
    ogDescription: description,
    ogType: "website",
    ogLocale: "en-US",
    ogSiteName: name,

    // Twitter
    twitterCard: "summary",
    twitterSite: "@wherewhere7",

    // Product specific (structured data will be generated)
    articleAuthor: [author],
    articleTag: keywords
});
useAnalytics();

function getDateString(date?: string | null) {
    if (!date) { return; }
    const d = new Date(date);
    return `${d.getUTCFullYear().toString().padStart(2, '0')}${(d.getUTCMonth() + 1).toString().padStart(2, '0')}${d.getUTCDate().toString().padStart(2, '0')}`;
}

const input = shallowRef('');
const username = shallowRef('');
const tweet = shallowRef('');

watch(input, (newValue, oldValue) => {
    if (newValue !== oldValue) {
        const match = newValue.trim().match(/^(?:(?:https?:\/\/)?(?:www\.)?(?:x|twitter)\.com\/)?@?([A-Za-z0-9_]{1,15})(?:\/status\/(\d+)(?:\/(?:video|photo)\/\d+)?)?\/?(?:[?#].*)?$/);
        username.value = match?.[1] || '';
        tweet.value = match?.[2] || '';
    }
});

function setInput(username: string, tweet?: string) {
    if (tweet) {
        username += `/status/${tweet}`;
    }
    input.value = username;
}

const sortOrder = shallowRef<"oldest" | "newest">("oldest");
const fromDate = shallowRef<string>();
const toDate = shallowRef<string>();

const type = shallowRef<PostType>({});

function setSeoMeta(username: string, tweet?: string) {
    meta.patch({
        // Basic SEO
        title: username
            ? tweet
                ? `${username} | ${tweet} | ${name}`
                : `${username} | ${name}`
            : name,
        // Open Graph
        ogTitle: username || name
    });
    setInput(username, tweet);
}

const check = ref<CheckType>({ live: true, saved: true });
const settings = {
    get value() {
        class ParamArray<T extends string> extends Array<T> {
            toString() {
                return this.join(',');
            }
        }
        const settings: {
            user?: string;
            tweet?: string;
            sort?: "oldest" | "newest";
            from?: string;
            to?: string;
            includes?: ParamArray<keyof PostType>;
            excludes?: ParamArray<keyof PostType>;
            nocheck?: ParamArray<keyof CheckType>;
        } = {};
        if (username.value) {
            settings.user = username.value;
        }
        if (tweet.value) {
            settings.tweet = tweet.value;
        }
        if (sortOrder.value !== "oldest") {
            settings.sort = sortOrder.value;
        }
        if (fromDate.value) {
            settings.from = fromDate.value;
        }
        if (toDate.value) {
            settings.to = toDate.value;
        }
        const includes = new ParamArray<keyof PostType>(), excludes = new ParamArray<keyof PostType>();
        if (type.value.replies === true) {
            includes.push("replies");
        }
        else if (type.value.replies === false) {
            excludes.push("replies");
        }
        if (type.value.retweets === true) {
            includes.push("retweets");
        }
        else if (type.value.retweets === false) {
            excludes.push("retweets");
        }
        if (type.value.quotes === true) {
            includes.push("quotes");
        }
        else if (type.value.quotes === false) {
            excludes.push("quotes");
        }
        if (type.value.media === true) {
            includes.push("media");
        }
        else if (type.value.media === false) {
            excludes.push("media");
        }
        if (includes.length) {
            settings.includes = includes;
        }
        if (excludes.length) {
            settings.excludes = excludes;
        }
        const nocheck = new ParamArray<keyof CheckType>();
        if (check.value.live === false) {
            nocheck.push("live");
        }
        if (check.value.saved === false) {
            nocheck.push("saved");
        }
        if (nocheck.length) {
            settings.nocheck = nocheck;
        }
        return settings;
    },
    set value(value) {
        username.value = value.user || '';
        tweet.value = value.tweet || '';
        sortOrder.value = value.sort || "oldest";
        fromDate.value = value.from;
        toDate.value = value.to;
        const postType: PostType = {};
        const includes = value.includes;
        if (includes?.length) {
            if (includes.includes("replies")) {
                postType.replies = true;
            }
            if (includes.includes("retweets")) {
                postType.retweets = true;
            }
            if (includes.includes("quotes")) {
                postType.quotes = true;
            }
            if (includes.includes("media")) {
                postType.media = true;
            }
        }
        const excludes = value.excludes;
        if (excludes?.length) {
            if (excludes.includes("replies")) {
                postType.replies = false;
            }
            if (excludes.includes("retweets")) {
                postType.retweets = false;
            }
            if (excludes.includes("quotes")) {
                postType.quotes = false;
            }
            if (excludes.includes("media")) {
                postType.media = false;
            }
        }
        type.value = postType;
        const nochecks = value.nocheck;
        check.value.live = !nochecks?.includes("live");
        check.value.saved = !nochecks?.includes("saved");
    }
};

let hashChanged = false;
function loadSettings() {
    if (hashChanged) {
        hashChanged = false;
        return;
    }
    const hash = location.hash.substring(1);
    if (hash) {
        const params = new URLSearchParams(hash);
        settings.value = new Proxy(params, {
            get(target, prop: string) {
                const value = target.get(prop);
                switch (prop) {
                    case "includes":
                    case "excludes":
                    case "nocheck":
                        return value?.split(',');
                    default:
                        return value;
                }
            }
        }) as any;
    }
    else {
        username.value = tweet.value = '';
        sortOrder.value = "oldest";
        fromDate.value = toDate.value = undefined;
        type.value = {};
    }
    setSeoMeta(username.value, tweet.value);
}

function setSettings() {
    const hash = '#' + new URLSearchParams(settings.value as Record<string, string>).toString();
    if (location.hash !== hash) {
        hashChanged = true;
        location.hash = hash;
        setSeoMeta(username.value, tweet.value);
    }
}

addEventListener("hashchange", loadSettings);

const isLoading = shallowRef(false);
let source: readonly WaybackItem[] = [];
const error = ref<unknown>();
const posts = ref<WaybackItem[]>([]);
const count = shallowRef(0);
async function getPosts(username: string, tweet?: string) {
    if (isLoading.value) { return []; }
    try {
        isLoading.value = true;
        count.value = 0;
        setSettings();
        error.value = undefined;
        if (tweet) {
            source = posts.value = [];
            const post = await getTwitterPost(username, tweet, getDateString(fromDate.value), getDateString(toDate.value));
            if (post) {
                count.value = 1;
                return posts.value = [post];
            }
            else {
                error.value = `No post found for tweet ID ${tweet} in ${username}`;
                return [];
            }
        }
        else {
            let temp = source = [] as WaybackItem[];
            posts.value = [];
            const sort = sortOrder.value === "newest" ? "reverse" : undefined;
            for await (const post of getTwitterPosts(username, sort, getDateString(fromDate.value), getDateString(toDate.value))) {
                temp.push(post);
            }
            if (count.value = temp.length) {
                temp = temp.sort(sortOrder.value === "newest"
                    ? (a, b) => (a.id < b.id ? 1 : a.id > b.id ? -1 : 0)
                    : (a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
                const count = Math.max(3, Math.floor(window.innerHeight / 200) * Math.floor((window.innerWidth / 420)));
                posts.value.push(...temp.slice(0, count));
                source = temp.slice(count);
            }
            else {
                error.value = `No posts found for ${username}`;
            }
            return temp;
        }
    }
    catch (e) {
        console.error(e);
        error.value = e;
        return [];
    }
    finally {
        isLoading.value = false;
    }
}

function onScroll() {
    if (!isLoading.value && source.length
        && (window.innerHeight + window.scrollY) >= document.body.offsetHeight - 500) {
        posts.value.push(...source.slice(0, 3));
        source = source.slice(3);
    }
}

onMounted(async () => {
    addEventListener("scroll", onScroll);
    addEventListener("resize", onScroll);
    loadSettings();
    if (!document.modelContext) {
        await import("@w3c/webmcp-polyfill").then(x => x.installWebMCP());
    }
    const modelContext = document.modelContext;
    if (modelContext) {
        modelContext.registerTool({
            name: "wayback",
            title: "Fetch archived posts",
            description: "Fetch archived Twitter posts using the current settings. Use get_settings to inspect them or set_settings to replace them before fetching. Ensure the 'Allow CORS' browser extension is enabled unless the target page is served by web.archive.org. Post type filters affect display, not the returned records. An empty array may mean no posts, a fetch error, or another fetch in progress.",
            outputSchema,
            async execute() {
                const result = await getPosts(username.value, tweet.value);
                if (!result.length && error.value) {
                    return error.value as any;
                }
                return result;
            }
        });
        modelContext.registerTool({
            name: "get_settings",
            title: "Get settings",
            description: "Get the current archive settings. Use before changing them with set_settings or fetching posts with wayback. Default or empty settings are omitted.",
            outputSchema: inputSchema,
            annotations: {
                readOnlyHint: true
            },
            execute() {
                return settings.value;
            }
        });
        modelContext.registerTool({
            name: "set_settings",
            title: "Set settings",
            description: "Replace the archive settings without fetching. Use get_settings to inspect the current settings first, and wayback to fetch with the new settings. Omitted or empty fields reset to their defaults; exclusion takes precedence for types in both lists.",
            inputSchema,
            execute(inputObject) {
                settings.value = inputObject;
                setInput(username.value, tweet.value);
                return "ok";
            }
        });
    }
});
</script>

<style lang="scss">
@use "./styles/boot";
@use "./styles/controls";
</style>

<style lang="scss" scoped>
@use "./styles/masonry";
@use "./styles/colors";

input,
section {
    min-width: 0;
    width: auto;
}

.stack-vertical {
    display: flex;
    flex-direction: column;
}

.stack-horizontal {
    display: flex;
    flex-direction: row;
}

.header {
    height: 32px;

    >form {
        position: fixed;
        margin: 0;
        left: 8px;
        right: 8px;
        column-gap: 8px;
        justify-content: space-between;
        max-width: calc(100vw - 16px);
        z-index: 10;
    }
}

.content-dialog :deep(.content-scroll-viewer>div) {
    overflow-y: auto;

    .content {
        overflow-y: auto;
        scrollbar-width: thin;
    }
}

.settings-card .toggle-switch {
    margin-left: 12px;
}

.masonry {
    @include masonry.masonry("420px", "8px", "8px");
}

.icon-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 6px 7px;
}

.refresh-ring {
    height: 100px;
    width: 100px;
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
}

.error {
    color: colors.$system-fill-color-critical;
    white-space: pre-wrap;
    word-wrap: break-word;
}
</style>