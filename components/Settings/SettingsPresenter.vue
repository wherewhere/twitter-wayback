<template>
    <div class="settings-presenter">
        <div class="header-root">
            <div class="icon-holder" v-check-slot="$slots.icon" aria-hidden="true">
                <slot name="icon"></slot>
            </div>
            <div class="header-panel">
                <span v-check-slot="$slots.header">
                    <slot name="header"></slot>
                </span>
                <span class="description" v-check-slot="$slots.description">
                    <slot name="description"></slot>
                </span>
            </div>
        </div>
        <div class="content-presenter" v-check-slot="$slots.default">
            <slot></slot>
        </div>
    </div>
</template>

<script lang="ts" setup>
import vCheckSlot from "../../directives/checkSlot";
</script>

<style lang="scss" scoped>
@use "../../styles/colors";
@use "../../styles/container";

$settings-card-description-font-size: colors.$caption-text-block-font-size;
$settings-card-header-icon-max-size: 20px;
$settings-card-header-icon-margin: 0 20px 0 2px;
$settings-card-vertical-header-content-spacing: 8px 0 0 0;

.settings-presenter {
    display: flex;
    justify-content: space-between;
    align-items: center;

    div.header-root {
        display: flex;
        align-items: center;
        flex: 1;
    }

    div.icon-holder {
        max-width: $settings-card-header-icon-max-size;
        max-height: $settings-card-header-icon-max-size;
        margin: $settings-card-header-icon-margin;
        fill: currentColor;
    }

    div.header-panel {
        display: flex;
        flex-direction: column;
        margin: 0 24px 0 0;
        word-wrap: break-word;
        word-break: break-word;
    }

    span.description {
        font-size: $settings-card-description-font-size;
        color: colors.$text-fill-color-secondary;
    }

    div.content-presenter {
        display: grid;
        grid-auto-flow: column;
        gap: calc(var(--design-unit) * 1px);
    }

    :deep(a.text-button) {
        font-weight: bold;
        text-decoration: inherit;
    }

    @include container.container(max-width, 476px) {
        flex-flow: column;
        justify-content: normal;
        align-items: normal;

        div.header-panel {
            margin: 0;
        }

        div.content-presenter {
            margin: $settings-card-vertical-header-content-spacing;
            grid-auto-flow: row;
        }

        .settings-nowarp & {
            flex-flow: row;
            justify-content: space-between;
            align-items: center;

            div.header-panel {
                margin: 0 calc(var(--design-unit) * 6px) 0 0;
            }

            div.content-presenter {
                margin: 0;
                grid-auto-flow: column;
            }
        }

        .settings-keepwarp & {
            flex-flow: column;
            justify-content: normal;
            align-items: normal;

            div.header-panel {
                margin: 0;
            }

            div.content-presenter {
                margin: $settings-card-vertical-header-content-spacing;
                grid-auto-flow: row;
            }
        }
    }
}
</style>