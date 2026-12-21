<template>
    <TransitionGroup class="list-view" name="list-view" role="list" tag="div">
        <slot></slot>
    </TransitionGroup>
</template>

<style lang="scss" scoped>
@use "../../styles/colors";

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