<template>
    <time :datetime="date.toISOString()">{{ date.toLocaleString() }}</time>
</template>

<script lang="ts" setup>
defineProps<{
    date: Date;
}>();
</script>