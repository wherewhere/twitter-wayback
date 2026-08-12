<template>
    <div class="root">
        <slot></slot>
    </div>
</template>

<style lang="scss" scoped>
.root {
    padding: 12px 16px;

    :deep() {
        p {
            &:first-child {
                margin-top: 0;
            }

            &:last-child {
                margin-bottom: 0;
            }
        }
    }
}
</style>