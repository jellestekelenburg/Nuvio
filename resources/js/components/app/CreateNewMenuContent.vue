<script setup lang="ts">
import FileUploadMenuItem from '@/components/app/FileUploadMenuItem.vue';
import FolderUploadMenuItem from '@/components/app/FolderUploadMenuItem.vue';

const props = defineProps<{
    itemComponent: any;
}>();

const emit = defineEmits<{
    (event: 'create-folder'): void;
    (event: 'close'): void;
    (event: 'create-folder-select'): void;
}>();
</script>

<template>
    <component
        :is="props.itemComponent"
        @select="emit('create-folder-select')"
        class="cursor-pointer rounded-sm p-2 text-sm outline-none hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground"
    >
        Create Folder
    </component>

    <div class="my-1 border-b border-file-border"></div>

    <FileUploadMenuItem :item-component="props.itemComponent" />
    <FolderUploadMenuItem :item-component="props.itemComponent" />
</template>

<style scoped></style>
