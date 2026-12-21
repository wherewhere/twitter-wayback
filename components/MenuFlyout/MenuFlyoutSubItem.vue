<template>
    <div class="menu-flyout-sub-item" ref="flyout" @pointerenter.prevent="pointerenter"
        @pointerleave.prevent="pointerleave" @focusout="focusout">
        <button class="root" role="menuitem" type="button" aria-haspopup="menu" :aria-expanded="open"
            :aria-controls="subMenuId" ref="trigger" @click.prevent.stop="click"
            @keydown.right.prevent.stop="openSubmenu" @keydown.esc="triggerEscape">
            <component v-if="icon" class="icon-root" :is="icon" aria-hidden="true" />
            <span class="text-block">{{ text }}</span>
            <ChevronRight12Regular class="sub-item-chevron" aria-hidden="true" />
        </button>
        <MenuFlyoutPresenter :id="subMenuId" class="sub-menu" :class="{ open }" ref="presenter"
            v-check-solt="$slots.default" @focusin="cancelHide" @keydown.left.prevent.stop="closeSubmenu"
            @keydown.esc.prevent.stop="closeSubmenu">
            <slot></slot>
        </MenuFlyoutPresenter>
    </div>
</template>

<script lang="ts" setup>
import "../../types.ts";
import { nextTick, onMounted, onUnmounted, shallowRef, useId, useTemplateRef, type Component } from "vue";
import { anchorPositioningAsync, isAnchorNameSupported } from "../../helpers/polyfills.ts";
import vCheckSolt from "../../directives/checkSolt.ts";
import ChevronRight12Regular from "@fluentui/svg-icons/icons/chevron_right_12_regular.svg?component";
import MenuFlyoutPresenter from "./MenuFlyoutPresenter.vue";

defineProps<{
    icon?: Component,
    text?: string
}>();

const open = shallowRef(false);
const subMenuId = `${useId()}-submenu`;

const presenter = useTemplateRef("presenter");
async function openSubmenu() {
    clearTimers();
    open.value = true;
    await nextTick();
    if (open.value) {
        presenter.value!.focusFirst();
    }
}

const trigger = useTemplateRef("trigger");
function closeSubmenu() {
    clearTimers();
    open.value = false;
    trigger.value!.focus();
}

function triggerEscape(event: KeyboardEvent) {
    if (open.value) {
        event.preventDefault();
        event.stopPropagation();
        closeSubmenu();
    }
}

const flyout = useTemplateRef("flyout");
function focusout(event: FocusEvent) {
    if (!(event.relatedTarget instanceof Node)
        || !flyout.value!.contains(event.relatedTarget)) {
        clearTimers();
        open.value = false;
    }
}

async function click(event: PointerEvent) {
    open.value = !open.value;
    await nextTick();
    if (open.value) {
        presenter.value!.focusFirst();
    }
}

let showTimer: number | undefined;
let hideTimer: number | undefined;
const defaultMenuShowDelay = 400;

function cancelHide() {
    if (hideTimer) {
        clearTimeout(hideTimer);
        hideTimer = undefined;
    }
}

function clearTimers() {
    if (showTimer) {
        clearTimeout(showTimer);
        showTimer = undefined;
    }
    cancelHide();
}

function pointerenter(event: PointerEvent) {
    cancelHide();
    if (event.pointerType === "mouse" || event.pointerType === "pen") {
        showTimer = window.setTimeout(() => open.value = true, defaultMenuShowDelay);
    }
}

function pointerleave(event: PointerEvent) {
    if (showTimer) {
        clearTimeout(showTimer);
        showTimer = undefined;
    }
    if (event.pointerType === "mouse" || event.pointerType === "pen") {
        hideTimer = window.setTimeout(() => {
            if (!(presenter.value!.$el as Node).contains(document.activeElement)) {
                open.value = false;
            }
        }, defaultMenuShowDelay);
    }
}

function hide() {
    clearTimers();
    open.value = false;
}

onMounted(() => document.addEventListener("click", hide));
onUnmounted(() => {
    document.removeEventListener("click", hide);
    clearTimers();
});

if (!isAnchorNameSupported) {
    onMounted(() => anchorPositioningAsync({
        elements: [flyout.value!, presenter.value!.$el]
    }));
}
</script>

<style lang="scss" scoped>
@use "../../styles/colors";

$menu-flyout-sub-item-background: colors.$subtle-fill-color-transparent;
$menu-flyout-sub-item-background-pointer-over: colors.$subtle-fill-color-secondary;
$menu-flyout-sub-item-background-pressed: colors.$subtle-fill-color-tertiary;
$menu-flyout-sub-item-background-sub-menu-opened: colors.$subtle-fill-color-secondary;
$menu-flyout-sub-item-background-disabled: colors.$subtle-fill-color-transparent;
$menu-flyout-sub-item-background-brush: colors.$subtle-fill-color-transparent;

$menu-flyout-sub-item-foreground: colors.$text-fill-color-primary;
$menu-flyout-sub-item-foreground-pointer-over: colors.$text-fill-color-primary;
$menu-flyout-sub-item-foreground-pressed: colors.$text-fill-color-primary;
$menu-flyout-sub-item-foreground-sub-menu-opened: colors.$text-fill-color-primary;
$menu-flyout-sub-item-foreground-disabled: colors.$text-fill-color-disabled;

$menu-flyout-sub-item-chevron: colors.$text-fill-color-secondary;
$menu-flyout-sub-item-chevron-pointer-over: colors.$text-fill-color-secondary;
$menu-flyout-sub-item-chevron-pressed: colors.$text-fill-color-tertiary;
$menu-flyout-sub-item-chevron-sub-menu-opened: colors.$text-fill-color-secondary;
$menu-flyout-sub-item-chevron-disabled: colors.$text-fill-color-disabled;

$menu-flyout-item-chevron-margin: 0 0 -1px 24px;
$menu-flyout-item-margin: 2px 4px;
$menu-flyout-item-theme-padding: 8px 11px;

$default-menu-show-delay: 400ms;

.menu-flyout-sub-item {
    .root {
        display: flex;
        align-items: center;
        background: $menu-flyout-sub-item-background;
        color: $menu-flyout-sub-item-foreground;
        border: none;
        fill: currentColor;
        font-size: colors.$content-control-font-size;
        border-radius: colors.$control-corner-radius;
        padding: $menu-flyout-item-theme-padding;
        margin: $menu-flyout-item-margin;
        text-align: start;
        white-space: nowrap;
        cursor: pointer;
        transition: background-color colors.$control-faster-animation-duration ease-in-out;
        anchor-name: --menu-flyout-sub-item;

        &:not(:disabled) {
            &:hover {
                background: $menu-flyout-sub-item-background-pointer-over;
                color: $menu-flyout-sub-item-foreground-pointer-over;
                border: none;
            }

            &:active {
                background: $menu-flyout-sub-item-background-pressed;
                color: $menu-flyout-sub-item-foreground-pressed;
                border: none;
            }
        }

        &:disabled {
            background: $menu-flyout-sub-item-background-disabled;
            color: $menu-flyout-sub-item-foreground-disabled;
            border: none;
        }

        .icon-root {
            margin-right: 12px;
            margin-top: -1px;
            width: 16px;
            height: 16px;

            svg {
                fill: currentColor;
            }
        }

        .text-block {
            flex: 1;
        }

        .sub-item-chevron {
            color: $menu-flyout-sub-item-chevron;
            margin: $menu-flyout-item-chevron-margin;
        }
    }

    .sub-menu {
        opacity: 0;
        display: none;
        transition: opacity colors.$control-faster-animation-duration linear,
            display colors.$control-faster-animation-duration allow-discrete;
        position-anchor: --menu-flyout-sub-item;
        position-area: span-block-end inline-end;
        position-try-order: most-block-size;
        position-try-fallbacks: span-block-start inline-end,
            span-block-end inline-start,
            span-block-start inline-start,
            span-right bottom,
            span-left bottom,
            span-right top,
            span-left top;

        &.open {
            opacity: 1;
            display: flex;

            @starting-style {
                opacity: 0;
            }
        }
    }
}
</style>