<script setup lang="ts">
import { emitter, FILE_UPLOAD_STARTED } from '@/composables/event-bus';

const props = defineProps<{
    itemComponent: any;
}>();
function onChange(event: Event) {
    const input = event.currentTarget;

    if (input instanceof HTMLInputElement && input.files?.length) {
        emitter.emit(FILE_UPLOAD_STARTED, input.files);
    }
}
</script>

<template>
    <component
        component
        :is="props.itemComponent"
        class="relative cursor-pointer rounded-sm p-2 text-sm outline-none focus-within:bg-accent focus-within:text-accent-foreground hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground"
    >
        Upload Folder

        <input
            @change="onChange"
            type="file"
            class="absolute top-0 right-0 bottom-0 left-0 cursor-pointer opacity-0"
            multiple
            directory
            webkitdirectory
        />
    </component>
</template>

<style scoped></style>
