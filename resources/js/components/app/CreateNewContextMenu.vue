<script setup lang="ts">
import {
    ContextMenuRoot,
    ContextMenuTrigger,
    ContextMenuContent,
    ContextMenuItem,
} from 'reka-ui';
import { ref, watch } from 'vue';
import CreateNewMenuContent from './CreateNewMenuContent.vue';

const emit = defineEmits<{ (e: 'create-folder'): void }>();

const isOpen = ref(false);
const shouldCreateFolder = ref(false);

function handleCreateFolderSelect() {
    shouldCreateFolder.value = true;
}

watch(isOpen, (open) => {
    if (!open && shouldCreateFolder.value) {
        shouldCreateFolder.value = false;
        requestAnimationFrame(() => {
            emit('create-folder');
        });
    }
});
</script>

<template>
    <ContextMenuRoot v-model:open="isOpen">
        <ContextMenuTrigger as-child>
            <div class="h-full">
                <slot />
            </div>
        </ContextMenuTrigger>

        <ContextMenuContent
            class="z-50 w-42 rounded-md border border-file-border bg-popover p-1 text-popover-foreground shadow-lg"
            @contextmenu.stop.prevent
        >
            <CreateNewMenuContent
                :item-component="ContextMenuItem"
                @create-folder-select="handleCreateFolderSelect"
            />
        </ContextMenuContent>
    </ContextMenuRoot>
</template>
