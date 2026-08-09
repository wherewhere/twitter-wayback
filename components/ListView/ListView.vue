<template>
    <TransitionGroup class="list-view" name="list-view" tag="div">
        <slot></slot>
    </TransitionGroup>
</template>

<style lang="scss" scoped>
@use "../../styles/colors.scss";

:deep(.list-view) {
    >.list-view {
        &-enter-active,
        &-leave-active {
            transition: opacity colors.$control-fast-animation-duration linear;
        }

        &-enter-from,
        &-leave-to {
            opacity: 0;
        }
    }
}
</style>