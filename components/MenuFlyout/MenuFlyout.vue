<script lang="ts">
const menus = {
    /** @private */
    hides: [] as (() => void)[],
    register(hide: () => void) {
        this.hides.push(hide);
    },
    unregister(hide: () => void) {
        const index = this.hides.indexOf(hide);
        if (index >= 0) {
            this.hides.splice(index, 1);
        }
    },
    hideAll() {
        for (const hide of this.hides) {
            hide();
        }
    }
};
</script>

<template>
    <div class="menu-flyout" :style="style" ref="flyout" @keydown.esc.prevent.stop="escape">
        <MenuFlyoutPresenter class="menu" :class="{ open }" ref="presenter">
            <slot></slot>
        </MenuFlyoutPresenter>
    </div>
</template>

<script lang="ts" setup>
import { nextTick, onMounted, onUnmounted, shallowRef, useTemplateRef, watch, type StyleValue } from "vue";
import { anchorPositioningAsync, isAnchorNameSupported } from "../../helpers/polyfills.ts";
import MenuFlyoutPresenter from "./MenuFlyoutPresenter.vue";

const { host, checker } = defineProps<{ host: HTMLElement, checker: (target: EventTarget | null) => boolean }>();
watch(
    () => host,
    (newHost, oldHost) => {
        if (newHost !== oldHost) {
            oldHost?.removeEventListener("contextmenu", contextmenu);
            newHost?.addEventListener("contextmenu", contextmenu);
        }
    });

const open = shallowRef(false);
const style = shallowRef<StyleValue>({});
const presenter = useTemplateRef("presenter");
const flyout = useTemplateRef("flyout");
let previousFocus: HTMLOrSVGElement | null;
async function contextmenu(event: MouseEvent) {
    if (checker(event.target)) {
        event.preventDefault();
        if (!flyout.value!.contains(document.activeElement)) {
            previousFocus = document.activeElement as HTMLOrSVGElement | null;
        }
        menus.hideAll();
        style.value = {
            display: "block",
            left: `${event.clientX}px`,
            top: `${event.clientY}px`
        };
        open.value = true;
        await nextTick();
        if (open.value) {
            presenter.value!.focusFirst();
        }
    }
}

function hide() {
    style.value = {};
    open.value = false;
}

function escape() {
    hide();
    previousFocus?.focus();
}

onMounted(() => {
    menus.register(hide);
    host?.addEventListener("contextmenu", contextmenu);
    document.addEventListener("click", hide);
});
onUnmounted(() => {
    host?.removeEventListener("contextmenu", contextmenu);
    document.removeEventListener("click", hide);
    menus.unregister(hide);
});

if (!isAnchorNameSupported) {
    onMounted(() => anchorPositioningAsync({
        elements: [flyout.value!, presenter.value!.$el]
    }));
}
</script>

<style lang="scss" scoped>
@use "../../styles/colors";

.menu-flyout {
    display: none;
    position: fixed;
    user-select: none;
    anchor-name: --menu-flyout;

    .menu {
        opacity: 0;
        display: none;
        transition: opacity colors.$control-faster-animation-duration linear,
            display colors.$control-faster-animation-duration allow-discrete;
        position-anchor: --menu-flyout;
        position-area: span-block-end inline-end;
        position-try-order: most-block-size;
        position-try-fallbacks: span-block-start inline-end,
            span-block-end inline-start,
            span-block-start inline-start;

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