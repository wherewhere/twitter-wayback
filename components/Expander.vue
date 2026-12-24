<template>
    <details :open="expanded">
        <summary>
            <div class="content-presenter">
                <slot name="header"></slot>
            </div>
            <div class="expand-collapse-chevron-border" aria-hidden="true">
                <ChevronDown12Regular class="expand-collapse-chevron" />
            </div>
        </summary>
        <div class="expander-content">
            <slot></slot>
        </div>
    </details>
</template>

<script setup lang="ts">
import "../types";
import ChevronDown12Regular from "@fluentui/svg-icons/icons/chevron_down_12_regular.svg?component";

const { expanded = false } = defineProps<{
    expanded?: boolean;
}>();
</script>

<style lang="scss" scoped>
@use "../styles/colors";
@use "../styles/converter";
@use "../styles/animated/up-down";
@use "../styles/controls/expander";

details {
    summary {
        list-style: none;

        .expand-collapse-chevron-border {
            display: flex;
            width: expander.$expander-chevron-button-size;
            height: expander.$expander-chevron-button-size;
            margin: expander.$expander-chevron-margin;
            border-radius: colors.$control-corner-radius;
            border: expander.$expander-chevron-border-thickness solid expander.$expander-chevron-border;
            background: expander.$expander-chevron-background;
            align-items: center;
            justify-content: center;

            .expand-collapse-chevron {
                width: expander.$expander-chevron-glyph-size;
                height: expander.$expander-chevron-glyph-size;
                fill: expander.$expander-chevron-foreground;
                @include up-down.normal-off;
            }
        }

        &:not(:disabled) {
            &:hover .expand-collapse-chevron-border {
                background: expander.$expander-chevron-background-pointer-over;
                border-color: expander.$expander-chevron-border-pointer-over;

                .expand-collapse-chevron {
                    fill: expander.$expander-chevron-foreground-pointer-over;
                }
            }

            &:active .expand-collapse-chevron-border {
                background: expander.$expander-chevron-background-pressed;
                border-color: expander.$expander-chevron-border-pressed;

                .expand-collapse-chevron {
                    fill: expander.$expander-chevron-foreground-pressed;
                    @include up-down.pressed-off;
                }
            }
        }

        &:disabled .expand-collapse-chevron-border {
            background: expander.$expander-chevron-background;
            border-color: expander.$expander-chevron-border;

            .expand-collapse-chevron {
                fill: expander.$expander-chevron-foreground;
            }
        }
    }

    &[open] summary {
        .expand-collapse-chevron-border .expand-collapse-chevron {
            display: inline;
            @include up-down.normal-on;
        }

        &:not(:disabled):active .expand-collapse-chevron-border .expand-collapse-chevron {
            @include up-down.pressed-on;
        }
    }

    .expander-content {
        background: expander.$expander-content-background;
        border-radius: converter.bottom-corner-radius-filter-converter(colors.$control-corner-radius);
        border-width: expander.$expander-content-border-thickness;
        border-style: solid;
        border-color: expander.$expander-content-border;
        min-height: expander.$expander-min-height;
        padding: expander.$expander-content-padding;
    }
}
</style>