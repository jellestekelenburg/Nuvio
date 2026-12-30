import { ref } from 'vue';
import type { Ref } from 'vue';
import type { FileSelectionIntent } from '@/composables/useFileSelection';
import { useMoveFiles } from '@/composables/useMoveFiles';
import {
    canDropFileSelection,
    FILE_MOVE_DRAG_TYPE,
    isFileMoveDrag,
    snapshotFileDrag,
} from '@/lib/file-drag-move';
import type { FileDragSelection, FileDropTarget } from '@/lib/file-drag-move';

export function useFileDragMove(
    currentParentId: Readonly<Ref<number | null>>,
    onMoved: () => void,
) {
    const drag = ref<FileDragSelection | null>(null);
    const activeDropTargetId = ref<number | null>(null);
    const { processing, submit } = useMoveFiles();

    function clearDrag(): void {
        drag.value = null;
        activeDropTargetId.value = null;
    }

    function startDrag(event: DragEvent, selection: FileSelectionIntent): void {
        clearDrag();

        if (
            !event.dataTransfer ||
            processing.value ||
            currentParentId.value === null ||
            (selection.mode === 'ids' && selection.ids.length === 0)
        ) {
            event.preventDefault();
            return;
        }

        drag.value = snapshotFileDrag(currentParentId.value, selection);
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData(FILE_MOVE_DRAG_TYPE, 'move');
    }

    function acceptsDrop(target: FileDropTarget | null): boolean {
        return Boolean(
            target &&
            drag.value &&
            !processing.value &&
            canDropFileSelection(drag.value, target, currentParentId.value),
        );
    }

    function dragOver(event: DragEvent, target: FileDropTarget | null): void {
        if (!event.dataTransfer || !isFileMoveDrag(event.dataTransfer)) {
            return;
        }

        event.stopPropagation();
        event.preventDefault();

        const allowed = acceptsDrop(target);
        event.dataTransfer.dropEffect = allowed ? 'move' : 'none';
        activeDropTargetId.value = allowed && target ? target.id : null;
    }

    function dragLeave(event: DragEvent, targetId: number): void {
        // Moving between descendants of a target is not a departure.
        if (
            event.currentTarget instanceof Node &&
            event.relatedTarget instanceof Node &&
            event.currentTarget.contains(event.relatedTarget)
        ) {
            return;
        }

        if (activeDropTargetId.value === targetId) {
            activeDropTargetId.value = null;
        }
    }

    function drop(event: DragEvent, target: FileDropTarget | null): void {
        if (!isFileMoveDrag(event.dataTransfer)) {
            return;
        }

        event.stopPropagation();
        event.preventDefault();

        const selection = drag.value;
        const allowed = acceptsDrop(target);
        clearDrag();

        if (!selection || !target || !allowed) {
            return;
        }

        submit({
            ...selection,
            targetParentId: target.id,
            onSuccess: onMoved,
        });
    }

    return {
        activeDropTargetId,
        processing,
        startDrag,
        clearDrag,
        dragOver,
        dragLeave,
        drop,
    };
}
