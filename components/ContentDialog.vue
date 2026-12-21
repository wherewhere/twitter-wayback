<template>
    <dialog class="content-dialog" ref="dialog">
        <div class="dialog-space">
            <div class="content-scroll-viewer">
                <div>
                    <div class="title">
                        <slot name="title"></slot>
                    </div>
                    <div class="content">
                        <slot></slot>
                    </div>
                </div>
            </div>
            <div class="command-space">
                <button v-if="PrimaryButtonText" type="button" @click="() => close('Primary')"
                    :class="['primary-button', getButtonStyle('Primary', DefaultButton)]"
                    :disabled="!IsPrimaryButtonEnabled">
                    {{ PrimaryButtonText }}
                </button>
                <button v-if="SecondaryButtonText" type="button" @click="() => close('Secondary')"
                    :class="['secondary-button', getButtonStyle('Secondary', DefaultButton)]"
                    :disabled="!IsSecondaryButtonEnabled">
                    {{ SecondaryButtonText }}
                </button>
                <button v-if="CloseButtonText" type="button" @click="() => close('None')"
                    :class="['close-button', getButtonStyle('Close', DefaultButton)]">
                    {{ CloseButtonText }}
                </button>
            </div>
        </div>
    </dialog>
</template>

<script lang="ts" setup>
import { onMounted, useTemplateRef } from "vue";
import { dialogPolyfillAsync, isDialogElementSupported } from "../helpers/polyfills";

export type ContentDialogResult = "None" | "Primary" | "Secondary";
const {
    DefaultButton = "None",
    PrimaryButtonText,
    IsPrimaryButtonEnabled = true,
    SecondaryButtonText,
    IsSecondaryButtonEnabled = true,
    CloseButtonText
} = defineProps<{
    DefaultButton?: ContentDialogResult | "Close";
    PrimaryButtonText?: string;
    IsPrimaryButtonEnabled?: boolean;
    SecondaryButtonText?: string;
    IsSecondaryButtonEnabled?: boolean;
    CloseButtonText?: string;
}>();

function getButtonStyle(currentButton: Exclude<ContentDialogResult, "None"> | "Close", defaultButton: ContentDialogResult | "Close") {
    return currentButton === defaultButton ? "accent" : undefined;
}

const dialog = useTemplateRef("dialog");
if (!isDialogElementSupported) {
    onMounted(() => dialogPolyfillAsync(dialog.value!));
}

function close(result: ContentDialogResult) {
    dialog.value!.close(result);
}

function showAsync() {
    return new Promise<ContentDialogResult>(resolve => {
        dialog.value!.returnValue = "None";
        dialog.value!.showModal();
        dialog.value!.addEventListener("close", ev => {
            const target = ev.target as HTMLDialogElement;
            if (target) {
                resolve(target.returnValue as ContentDialogResult);
            }
        }, { once: true });
    })
}

defineExpose({
    showAsync,
    hide: () => close("None")
});
</script>

<style lang="scss" scoped>
@use "../styles/colors" as *;
@use "../styles/controls/dialog";

.dialog-space {
    flex: 1;
    display: flex;
    overflow: inherit;
    flex-direction: column;
    justify-content: space-between;
    border-radius: $overlay-corner-radius;

    .content-scroll-viewer {
        flex: 1;
        display: flex;
        flex-direction: column;
        overflow: auto;
        scrollbar-width: none;

        >div {
            flex: 1;
            display: flex;
            flex-direction: column;
            background: dialog.$content-dialog-top-overlay;
            padding: dialog.$content-dialog-padding;
            border-bottom: dialog.$content-dialog-separator-thickness solid dialog.$content-dialog-separator-border;

            .title {
                margin-bottom: dialog.$content-dialog-title-margin-bottom;
                font-size: 20px;
                font-weight: 600;
                word-wrap: break-word;
                max-lines: 2;
            }

            .content {
                flex: 1;
                word-wrap: break-word;
            }
        }
    }

    .command-space {
        display: flex;
        justify-content: flex-end;
        column-gap: dialog.$content-dialog-button-spacing;
        padding: dialog.$content-dialog-padding;
        background: dialog.$content-dialog-background;

        button {
            flex: 1;
            max-width: 50%;
        }
    }
}
</style>