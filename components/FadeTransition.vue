<template>
    <Transition name="fade" mode="out-in">
        <slot></slot>
    </Transition>
</template>

<style lang="scss" scoped>
.fade {
    &-enter-active {
        transition: opacity 0.15s cubic-bezier(0.1, 0.9, 0.2, 1);
    }

    &-leave-active {
        transition: opacity 0.075s cubic-bezier(0.7, 0, 1, 0.5);
    }

    &-enter-from,
    &-leave-to {
        opacity: 0;
    }
}
</style>