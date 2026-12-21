<template>
    <div class="toggle-switch" :class="{ on: isOn, dragging: isNumber(dragPosition) }" role="switch" tabindex="0"
        :aria-checked="isOn" @keydown="keydown">
        <div class="toggle-switch-clickregion" @click="click" @pointerdown="pointerdown" @pointermove="pointermove"
            @pointerup="pointerup" @pointercancel="pointercancel" @lostpointercapture="pointercancel">
            <div class="toggle-switch-track">
                <div class="toggle-switch-thumb" ref="thumb" :style="style">
                    <i class="toggle-switch-thumb-knob"></i>
                </div>
            </div>
            <span class="toggle-switch-values" aria-hidden="true">
                <slot v-if="isOn" name="on">On</slot>
                <slot v-else name="off">Off</slot>
            </span>
        </div>
    </div>
</template>

<script lang="ts" setup>
import { computed, shallowRef, useTemplateRef } from "vue";

const isOn = defineModel<boolean>({ default: false });
function keydown(event: KeyboardEvent) {
    switch (event.key) {
        case ' ':
            event.preventDefault();
            isOn.value = !isOn.value;
            break;
        case "ArrowRight":
        case "ArrowUp":
            event.preventDefault();
            isOn.value = true;
            break;
        case "ArrowLeft":
        case "ArrowDown":
            event.preventDefault();
            isOn.value = false;
            break;
    }
}

let suppressClick = false;
function click(event: MouseEvent) {
    if (suppressClick && event.detail) {
        suppressClick = false;
    }
    else {
        isOn.value = !isOn.value;
    }
}

const thumb = useTemplateRef("thumb");

let pointerId: number | undefined;
let startX = 0;
let startPosition = 0;
function pointerdown(event: PointerEvent) {
    if (!pointerId && event.isPrimary && !event.button) {
        suppressClick = false;
        pointerId = event.pointerId;
        startX = event.clientX;
        startPosition = new DOMMatrixReadOnly(getComputedStyle(thumb.value!).transform).m41;
        (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    }
}

const dragPosition = shallowRef<number>();
function isNumber(value?: number): value is number {
    return typeof value === "number";
}
const style = computed(() => {
    if (isNumber(dragPosition.value)) {
        return {
            transform: `translateX(min(${dragPosition.value}px, calc(40px - 100%)))`
        };
    }
});

const maxPosition = 20;
function pointermove(event: PointerEvent) {
    if (event.pointerId === pointerId) {
        const distance = event.clientX - startX;
        if (isNumber(dragPosition.value) || Math.abs(distance) > 3) {
            dragPosition.value = Math.max(0, Math.min(maxPosition, startPosition + distance));
        }
    }
}

function pointerup(event: PointerEvent) {
    if (event.pointerId === pointerId) {
        pointermove(event);
        if (isNumber(dragPosition.value)) {
            isOn.value = dragPosition.value >= (40 - parseFloat(getComputedStyle(thumb.value!).width)) / 2;
            suppressClick = true;
        }
        pointerId = undefined;
        dragPosition.value = undefined;
    }
}

function pointercancel(event: PointerEvent) {
    if (event.pointerId === pointerId) {
        suppressClick = true;
        pointerId = undefined;
        dragPosition.value = undefined;
    }
}
</script>

<style lang="scss" scoped>
@use "../styles/colors";

$toggle-switch-on-stroke-thickness: 0;
$toggle-switch-outer-border-stroke-thickness: 1px;

$toggle-switch-content-foreground: colors.$text-fill-color-primary;
$toggle-switch-content-foreground-disabled: colors.$text-fill-color-disabled;
$toggle-switch-header-foreground: colors.$text-fill-color-primary;
$toggle-switch-header-foreground-disabled: colors.$text-fill-color-disabled;

$toggle-switch-container-background: colors.$subtle-fill-color-transparent;
$toggle-switch-container-background-pointer-over: colors.$subtle-fill-color-transparent;
$toggle-switch-container-background-pressed: colors.$subtle-fill-color-transparent;
$toggle-switch-container-background-disabled: colors.$subtle-fill-color-transparent;

$toggle-switch-fill-off: colors.$control-alt-fill-color-secondary;
$toggle-switch-fill-off-pointer-over: colors.$control-alt-fill-color-tertiary;
$toggle-switch-fill-off-pressed: colors.$control-alt-fill-color-quarternary;
$toggle-switch-fill-off-disabled: colors.$control-alt-fill-color-disabled;

$toggle-switch-stroke-off: colors.$control-strong-stroke-color-default;
$toggle-switch-stroke-off-pointer-over: colors.$control-strong-stroke-color-default;
$toggle-switch-stroke-off-pressed: colors.$control-strong-stroke-color-default;
$toggle-switch-stroke-off-disabled: colors.$control-strong-stroke-color-disabled;

$toggle-switch-fill-on: colors.$accent-fill-color-default;
$toggle-switch-fill-on-pointer-over: colors.$accent-fill-color-secondary;
$toggle-switch-fill-on-pressed: colors.$accent-fill-color-tertiary;
$toggle-switch-fill-on-disabled: colors.$accent-fill-color-disabled;

$toggle-switch-stroke-on: colors.$accent-fill-color-default;
$toggle-switch-stroke-on-pointer-over: colors.$accent-fill-color-secondary;
$toggle-switch-stroke-on-pressed: colors.$accent-fill-color-tertiary;
$toggle-switch-stroke-on-disabled: colors.$accent-fill-color-disabled;

$toggle-switch-knob-fill-off: colors.$text-fill-color-secondary;
$toggle-switch-knob-fill-off-pointer-over: colors.$text-fill-color-secondary;
$toggle-switch-knob-fill-off-pressed: colors.$text-fill-color-secondary;
$toggle-switch-knob-fill-off-disabled: colors.$text-fill-color-disabled;

$toggle-switch-knob-fill-on: colors.$text-on-accent-fill-color-primary;
$toggle-switch-knob-fill-on-pointer-over: colors.$text-on-accent-fill-color-primary;
$toggle-switch-knob-fill-on-pressed: colors.$text-on-accent-fill-color-primary;
$toggle-switch-knob-fill-on-disabled: colors.$text-on-accent-fill-color-disabled;

$toggle-switch-top-header-margin: 0 0 4px 0;
$toggle-switch-pre-content-margin: 10px;
$toggle-switch-post-content-margin: 10px;

$toggle-switch-theme-min-width: 154px;

$reposition-delay: 33ms;
$reposition-duration: 367ms;
$reposition-key-spline: 0.1, 0.9, 0.2, 1;

$control-faster-animation: colors.$control-faster-animation-duration cubic-bezier(colors.$control-fast-out-slow-in-key-spline);

.toggle-switch {
    font-family: colors.$content-control-theme-font-family;
    font-size: colors.$content-control-font-size;
    line-height: colors.$content-control-line-height;
    color: $toggle-switch-content-foreground;
    border-radius: colors.$control-corner-radius;
    outline-offset: 7px;

    .toggle-switch-clickregion {
        touch-action: none;
        user-select: none;
        display: flex;
        background: $toggle-switch-container-background;
        align-items: center;
        column-gap: 12px;

        .toggle-switch-track {
            box-sizing: border-box;
            border-radius: 10px;
            width: 40px;
            height: 20px;
            display: flex;
            position: relative;
            align-items: center;
            background: $toggle-switch-fill-off;
            border: $toggle-switch-outer-border-stroke-thickness solid $toggle-switch-stroke-off;
            transition: background-color colors.$control-faster-animation-duration ease-in-out;

            .toggle-switch-thumb {
                left: 0;
                width: 20px;
                height: 20px;
                transition:
                    transform $reposition-duration cubic-bezier($reposition-key-spline) $reposition-delay,
                    width $control-faster-animation;
                display: flex;
                position: absolute;
                justify-content: center;
                align-items: center;

                .toggle-switch-thumb-knob {
                    border-radius: 7px;
                    width: 12px;
                    height: 12px;
                    margin-left: -3px;
                    background: $toggle-switch-knob-fill-off;
                    transition:
                        width $control-faster-animation,
                        height $control-faster-animation,
                        background-color colors.$control-faster-animation-duration;
                }
            }
        }

        .toggle-switch-values {
            vertical-align: top;
            color: $toggle-switch-content-foreground;
        }

        &:hover {
            background: $toggle-switch-container-background-pointer-over;

            .toggle-switch-track {
                background: $toggle-switch-fill-off-pointer-over;
                border-color: $toggle-switch-stroke-off-pointer-over;

                .toggle-switch-thumb .toggle-switch-thumb-knob {
                    width: 14px;
                    height: 14px;
                    background: $toggle-switch-knob-fill-off-pointer-over;
                }
            }
        }

        &:active {
            background: $toggle-switch-container-background-pressed;

            .toggle-switch-track {
                background: $toggle-switch-fill-off-pressed;
                border-color: $toggle-switch-stroke-off-pressed;

                .toggle-switch-thumb {
                    width: 23px;

                    .toggle-switch-thumb-knob {
                        width: 17px;
                        background: $toggle-switch-knob-fill-off-pressed;
                    }
                }
            }
        }
    }

    &.on .toggle-switch-clickregion {
        .toggle-switch-track {
            background: $toggle-switch-fill-on;
            border-color: $toggle-switch-stroke-on;

            .toggle-switch-thumb {
                transform: translateX(calc(40px - 100%));

                .toggle-switch-thumb-knob {
                    background: $toggle-switch-knob-fill-on;
                }
            }
        }

        &:hover {
            background: $toggle-switch-container-background-pointer-over;

            .toggle-switch-track {
                background: $toggle-switch-fill-on-pointer-over;
                border-color: $toggle-switch-stroke-on-pointer-over;

                .toggle-switch-thumb .toggle-switch-thumb-knob {
                    background: $toggle-switch-knob-fill-on-pointer-over;
                }
            }
        }

        &:active {
            background: $toggle-switch-container-background-pressed;

            .toggle-switch-track {
                background: $toggle-switch-fill-on-pressed;
                border-color: $toggle-switch-stroke-on-pressed;

                .toggle-switch-thumb .toggle-switch-thumb-knob {
                    background: $toggle-switch-knob-fill-on-pressed;
                }
            }
        }
    }

    &.dragging .toggle-switch-clickregion .toggle-switch-track .toggle-switch-thumb {
        transition: width $control-faster-animation;
    }

    &.right-aligned-compact-toggle-switch {
        text-align: right;

        .toggle-switch-clickregion {
            flex-direction: row-reverse;
        }
    }
}
</style>