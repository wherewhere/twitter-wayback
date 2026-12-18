const object = "object";
const string = "string";
const array = "array";
const number = "number";
const date = "date";

const oldest = "oldest";
const postTypes = ["replies", "retweets", "quotes", "media"] as const;

export const inputSchema = {
    type: object,
    description: "Settings for viewing archived Twitter posts.",
    properties: {
        user: {
            type: string,
            description: "Twitter username whose archived posts to view.",
            pattern: "^[A-Za-z0-9_]{1,15}$"
        },
        tweet: {
            type: string,
            description: "ID of a specific tweet to view.",
            pattern: "^\\d+$"
        },
        sort: {
            type: string,
            description: "Order in which posts are displayed.",
            enum: [oldest, "newest"],
            default: oldest
        },
        from: {
            type: string,
            format: date,
            description: "Start date for the archive search, in YYYY-MM-DD format."
        },
        to: {
            type: string,
            format: date,
            description: "End date for the archive search, in YYYY-MM-DD format."
        },
        includes: {
            type: array,
            description: "Post types to include.",
            items: {
                type: string,
                enum: postTypes
            }
        },
        excludes: {
            type: array,
            description: "Post types to exclude. Exclusion takes precedence over inclusion for the same type.",
            items: {
                type: string,
                enum: postTypes
            }
        },
        nocheck: {
            type: array,
            description: "Whether to skip the check for media live or saved.",
            items: {
                type: string,
                enum: ["live", "saved"]
            }
        }
    }
} as const;

export const outputSchema = {
    type: array,
    description: "Archived posts. When a specific tweet is not found, its entry is null when serialized as JSON.",
    items: {
        type: object,
        properties: {
            id: {
                type: "string",
                description: "Numeric tweet ID.",
                pattern: "^\\d+$"
            },
            original: {
                type: string,
                description: "Original tweet URL."
            },
            mimetype: {
                type: string,
                description: "MIME type of the archived page."
            },
            timestamp: {
                type: string,
                description: "Timestamp of the archived capture."
            },
            groupcount: {
                type: number,
                description: "Number of captures for the original URL."
            }
        },
        required: ["id", "original", "mimetype", "timestamp", "groupcount"]
    }
} as const;