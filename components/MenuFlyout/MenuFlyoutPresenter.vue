<template>
    <ListView class="menu-flyout-presenter" role="menu" ref="list" @keydown="keydown">
        <slot></slot>
    </ListView>
</template>

<script lang="ts" setup>
import { useTemplateRef } from "vue";
import ListView from "../ListView/ListView.vue";

const list = useTemplateRef("list");

function getItems(menu: ParentNode) {
    return (Array.prototype as HTMLElement[]).filter.call(
        menu.querySelectorAll<HTMLElement>("[role='menuitem']:not([aria-disabled='true'])"),
        (item: HTMLElement) => item.closest(".menu-flyout-presenter") === menu);
}

function focusFirst() {
    const menu: ParentNode = list.value!.$el;
    (Array.prototype as HTMLElement[]).find.call(
        menu.querySelectorAll<HTMLElement>("[role='menuitem']:not([aria-disabled='true'])"),
        (item: HTMLElement) => item.closest(".menu-flyout-presenter") === menu)?.focus();
}

function keydown(event: KeyboardEvent) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp" || event.key === "Home" || event.key === "End") {
        const menu = event.currentTarget as ParentNode;
        const items = getItems(menu);
        if (items.length) {
            function stopEvent(event: KeyboardEvent) {
                event.preventDefault();
                event.stopPropagation();
            }
            switch (event.key) {
                case "Home":
                    stopEvent(event);
                    items[0].focus();
                    break;
                case "End":
                    stopEvent(event);
                    items[items.length - 1].focus();
                    break;
                default:
                    const index = items.indexOf(document.activeElement as HTMLElement);
                    if (index >= 0) {
                        stopEvent(event);
                        const direction = event.key === "ArrowDown" ? 1 : -1;
                        items[(index + direction + items.length) % items.length].focus();
                    }
            }
        }
    }
}

defineExpose({ focusFirst });
</script>

<style lang="scss" scoped>
@use "../../styles/colors";

$menu-flyout-presenter-background: colors.$solid-background-fill-color-tertiary;
$menu-flyout-presenter-border-brush: colors.$surface-stroke-color-flyout;
$menu-flyout-presenter-border-thickness: 1px;

$menu-flyout-presenter-theme-padding: 2px 0;
$menu-flyout-theme-min-height: 32px;

.menu-flyout-presenter {
    display: flex;
    max-height: 100%;
    overflow-y: auto;
    box-sizing: border-box;
    flex-direction: column;
    position: fixed;
    background-color: $menu-flyout-presenter-background;
    border: $menu-flyout-presenter-border-thickness solid $menu-flyout-presenter-border-brush;
    min-width: 96px;
    min-height: $menu-flyout-theme-min-height;
    box-shadow: 0 8px 16px rgba(0, 0, 0, .14);
    padding: $menu-flyout-presenter-theme-padding;
    border-radius: colors.$overlay-corner-radius;
    scrollbar-width: thin;
    z-index: 10000;
}
</style>