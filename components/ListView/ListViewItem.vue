<template>
    <component :is="tag" :class="['content-border', { selected }]" role="listitem">
        <slot></slot>
    </component>
</template>

<script lang="ts" setup>
const { tag = "div" } = defineProps<{
    selected?: boolean;
    tag?: string;
}>();
</script>

<style lang="scss" scoped>
@use "../../styles/colors";

$list-view-item-disabled-theme-opacity: 0.55;
$list-view-item-selected-border-theme-thickness: 4px;
$list-view-item-min-width: 88px;
$list-view-item-min-height: 40px;
$list-view-item-compact-selected-border-theme-thickness: 4px;

$list-view-item-border-background: colors.$subtle-fill-color-tertiary;
$list-view-item-background: colors.$subtle-fill-color-transparent;
$list-view-item-background-pointer-over: colors.$subtle-fill-color-secondary;
$list-view-item-background-pressed: colors.$subtle-fill-color-tertiary;
$list-view-item-background-selected: colors.$subtle-fill-color-secondary;
$list-view-item-background-selected-pointer-over: colors.$subtle-fill-color-tertiary;
$list-view-item-background-selected-pressed: colors.$subtle-fill-color-secondary;

$list-view-item-foreground: colors.$text-fill-color-primary;
$list-view-item-foreground-pointer-over: colors.$text-fill-color-primary;
$list-view-item-foreground-pressed: colors.$text-fill-color-primary;
$list-view-item-foreground-selected: colors.$text-fill-color-primary;
$list-view-item-foreground-selected-pointer-over: colors.$text-fill-color-primary;
$list-view-item-foreground-selected-pressed: colors.$text-fill-color-primary;

$list-view-item-selection-indicator-brush: colors.$accent-fill-color-default;
$list-view-item-selection-indicator-pointer-over-brush: colors.$accent-fill-color-default;
$list-view-item-selection-indicator-pressed-brush: colors.$accent-fill-color-default;
$list-view-item-selection-indicator-disabled-brush: colors.$accent-fill-color-disabled;

.content-border {
    font-family: colors.$content-control-theme-font-family;
    font-size: colors.$content-control-font-size;
    line-height: colors.$content-control-line-height;
    background: $list-view-item-background;
    color: $list-view-item-foreground;
    border: none;
    fill: currentColor;
    padding: 0 12px;
    position: relative;
    text-align: start;
    min-width: $list-view-item-min-width;
    min-height: $list-view-item-min-height;
    border-radius: colors.$control-corner-radius;
    transition: opacity colors.$control-faster-animation-duration ease-in-out,
        background-color colors.$control-faster-animation-duration ease-in-out;

    &::before {
        content: '';
        position: absolute;
        left: 0;
        width: 3px;
        min-height: 16px;
        height: calc(100% - 40px);
        opacity: 0;
        border-radius: 1.5px;
        background: $list-view-item-selection-indicator-brush;
        transition: opacity colors.$control-faster-animation-duration ease-in-out,
            background-color colors.$control-faster-animation-duration ease-in-out,
            transform colors.$control-faster-animation-duration cubic-bezier(1, 0, 0, 0);
    }

    &:hover {
        color: $list-view-item-foreground-pointer-over;
        background: $list-view-item-background-pointer-over;
        border: none;
    }

    &:active {
        color: $list-view-item-foreground-pressed;
        background: $list-view-item-background-pressed;
        border: none;

        &::before {
            transform: scaleY(0.625);
        }
    }

    &.selected {
        color: $list-view-item-foreground-selected;
        background: $list-view-item-background-selected;

        &::before {
            opacity: 1;
        }

        &:hover {
            color: $list-view-item-foreground-selected-pointer-over;
            background: $list-view-item-background-selected-pointer-over;
        }

        &:active {
            color: $list-view-item-foreground-selected-pressed;
            background: $list-view-item-background-selected-pressed;
        }
    }

    &:disabled {
        opacity: $list-view-item-disabled-theme-opacity;
        border: none;
    }
}
</style>