import { popString } from "./utils";

function getApi(params: Record<string, string> & Partial<{
    url: string,
    matchType: string,
    collapse: string,
    output: string,
    fl: string,
    filter: string,
    sort?: "regular" | "reverse" | "closest",
    from?: string,
    to?: string
}>) {
    const url = new URL("https://web.archive.org/web/timemap/json");
    url.search = new URLSearchParams(params).toString();
    return url;
}

class TweetID implements Object {
    readonly value: bigint;
    constructor(value: bigint | boolean | number | string) {
        this.value = BigInt(value);
    }
    toString(radix?: number) {
        return this.value.toString(radix);
    }
    valueOf() {
        return this.value;
    }
    toJSON() {
        return this.toString();
    }
    [Symbol.toPrimitive](hint: "string" | "number" | "default") {
        return hint === "string" ? this.toString() : this.value;
    }
}

export class WaybackItem {
    readonly id: TweetID;
    readonly original: string;
    readonly mimetype: string;
    timestamp: string;
    readonly groupcount: number;
    selected: boolean;

    constructor(original: string, mimetype: string, timestamp: string, groupcount: string, selected = false) {
        this.id = new TweetID(popString(original.split('/')) || 0);
        this.original = original;
        this.mimetype = mimetype;
        this.timestamp = timestamp;
        this.groupcount = +groupcount;
        this.selected = selected;
    }

    get wayback() {
        return `https://web.archive.org/web/${this.timestamp}if_/${this.original}`;
    }

    async fetch() {
        const url = getApi({
            url: this.original,
            output: "json",
            fl: "original,mimetype,timestamp",
            filter: "!statuscode:[45].."
        });
        return fetch(url).then<string[][] | undefined>(x => x.json());
    }
}

export async function getTwitterPost(username: string, tweet: string, from?: string, to?: string) {
    if (!username || !tweet) { return; }
    const params: Parameters<typeof getApi>[0] = {
        url: `twitter.com/${username}/status/${tweet}`,
        collapse: "urlkey",
        output: "json",
        fl: "original,mimetype,timestamp,groupcount",
        filter: "!statuscode:[45].."
    }
    if (from) { params.from = from; }
    if (to) { params.to = to; }
    const url = getApi(params);
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`Failed to fetch: ${response.status} ${response.statusText}`);
    }
    const data: (string[] | undefined)[] | undefined = await response.json();
    if (Array.isArray(data)) {
        if (data.length >= 2) {
            const item = data[1];
            if (Array.isArray(item)) {
                const [original, mimetype, timestamp, groupcount] = item;
                return new WaybackItem(original, mimetype, timestamp, groupcount, true);
            }
        }
    }
}

export async function* getTwitterPosts(username: string, sort?: "regular" | "reverse" | "closest", from?: string, to?: string) {
    if (!username) { return; }
    const params: Parameters<typeof getApi>[0] = {
        url: `twitter.com/${username}/status/`,
        matchType: "prefix",
        collapse: "urlkey",
        output: "json",
        fl: "original,mimetype,timestamp,groupcount",
        filter: "!statuscode:[45].."
    }
    if (sort) { params.sort = sort; }
    if (from) { params.from = from; }
    if (to) { params.to = to; }
    const url = getApi(params);
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`Failed to fetch: ${response.status} ${response.statusText}`);
    }
    const data: (string[] | undefined)[] | undefined = await response.json();
    if (Array.isArray(data)) {
        for (const item of data.slice(1)) {
            if (Array.isArray(item)) {
                const [original, mimetype, timestamp, groupcount] = item;
                const split = original.split('/').filter(x => !!x);
                if (split.length === 5 && !isNaN(+split.pop()!)) {
                    yield new WaybackItem(original, mimetype, timestamp, groupcount, true);
                }
            }
        }
    }
}

import { computed, shallowRef } from "vue";

async function checkAccessibleAsync(url: string, result: { value?: boolean }) {
    try {
        const response = await fetch(url, { method: "HEAD", referrerPolicy: "no-referrer" });
        result.value = response.ok;
    }
    catch {
        result.value = false;
    }
}

function checkUrl(url: string, result: { value?: boolean }) {
    const value = result.value;
    if (typeof value === "undefined") {
        checkAccessibleAsync(url, result);
    }
    return value;
}

export class SaveURL {
    readonly #live = shallowRef<boolean>();
    readonly live = computed(() => checkUrl(this.url, this.#live));

    readonly #saved = shallowRef<boolean>();
    readonly saved = computed(() => checkUrl(this.wayback, this.#saved));

    constructor(public readonly url: string) { }

    get save() {
        return `https://web.archive.org/save/${this.url}`;
    }
    get saveEmbed() {
        return `https://web.archive.org/save/_embed/${this.url}`;
    }
    get wayback() {
        return `https://web.archive.org/web/${this.url}`;
    }
}