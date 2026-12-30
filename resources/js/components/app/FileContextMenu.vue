<script setup lang="ts">
import { SquarePen, InfoIcon } from '@lucide/vue';
import {
    ContextMenuContent,
    ContextMenuItem,
    ContextMenuRoot,
    ContextMenuTrigger,
} from 'reka-ui';
import { ref, watch } from 'vue';
import CreateNewMenuContent from './CreateNewMenuContent.vue';

const emit = defineEmits<{
    (event: 'rename' | 'details' | 'create-folder'): void;
}>();
const isOpen = ref(false);
const pendingAction = ref<'rename' | 'create-folder' | 'details' | null>(null);

watch(isOpen, (open) => {
    if (open || !pendingAction.value) return;

    const action = pendingAction.value;
    pendingAction.value = null;
    requestAnimationFrame(() => emit(action));
});
</script>

<template>
    <ContextMenuRoot v-model:open="isOpen">
        <ContextMenuTrigger as-child>
            <slot />
        </ContextMenuTrigger>
        <ContextMenuContent
            class="z-50 min-w-44 rounded-md border border-file-border bg-popover p-1 text-popover-foreground shadow-lg"
            @contextmenu.stop.prevent
        >
            <CreateNewMenuContent
                :item-component="ContextMenuItem"
                @create-folder-select="pendingAction = 'create-folder'"
            />

            <div class="my-1 border-b border-file-border"></div>

            <ContextMenuItem
                class="flex cursor-pointer items-center gap-2 rounded-sm p-2 text-sm outline-none hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground"
                @select="pendingAction = 'rename'"
            >
                <SquarePen class="size-4" />
                Rename
            </ContextMenuItem>

            <ContextMenuItem
                class="flex cursor-pointer items-center gap-2 rounded-sm p-2 text-sm outline-none hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground"
                @select="pendingAction = 'details'"
            >
                <InfoIcon class="size-4" />
                Details
            </ContextMenuItem>
        </ContextMenuContent>
    </ContextMenuRoot>
</template>
