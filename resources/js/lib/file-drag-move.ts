import type { FileSelectionIntent } from '@/composables/useFileSelection';

export const FILE_MOVE_DRAG_TYPE = 'application/x-nuvio-file-selection';

export type FileDragSelection = {
    sourceParentId: number;
    selection: FileSelectionIntent;
};

export type FileDropTarget = {
    id: number;
    kind: 'child' | 'ancestor';
};

/**
 * The transfer marker distinguishes app moves from OS file uploads.
 * Never trust transferred IDs: a move uses only the local drag snapshot.
 */
export function isFileMoveDrag(
    transfer: Pick<DataTransfer, 'types'> | null,
): boolean {
    return transfer?.types.includes(FILE_MOVE_DRAG_TYPE) ?? false;
}

export function isExternalFileDrag(
    transfer: Pick<DataTransfer, 'types'> | null,
): boolean {
    return Boolean(
        transfer?.types.includes('Files') && !isFileMoveDrag(transfer),
    );
}

/**
 * Capture the selection at dragstart, independent of subsequent UI changes.
 */
export function snapshotFileDrag(
    sourceParentId: number,
    selection: FileSelectionIntent,
): FileDragSelection {
    return {
        sourceParentId,
        selection:
            selection.mode === 'ids'
                ? { mode: 'ids', ids: [...selection.ids] }
                : { mode: 'all', excludedIds: [...selection.excludedIds] },
    };
}

/**
 * A folder must be a different destination, not itself part of the selection.
 * Folder-wide selection refers to direct children of the source, not ancestors.
 * The move endpoint remains authoritative for ownership, tree and stale data.
 */
export function canDropFileSelection(
    drag: FileDragSelection,
    target: FileDropTarget,
    currentParentId: number | null,
): boolean {
    if (
        drag.sourceParentId !== currentParentId ||
        drag.sourceParentId === target.id
    ) {
        return false;
    }

    if (drag.selection.mode === 'ids') {
        return (
            drag.selection.ids.length > 0 &&
            !drag.selection.ids.includes(target.id)
        );
    }

    return (
        target.kind === 'ancestor' ||
        drag.selection.excludedIds.includes(target.id)
    );
}
