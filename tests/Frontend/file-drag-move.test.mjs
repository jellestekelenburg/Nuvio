import assert from 'node:assert/strict';
import test from 'node:test';
import {
    canDropFileSelection,
    FILE_MOVE_DRAG_TYPE,
    isExternalFileDrag,
    isFileMoveDrag,
    snapshotFileDrag,
} from '../../resources/js/lib/file-drag-move.ts';

test('external files, internal moves and unrelated drags are distinct', () => {
    const external = { types: ['Files'] };
    const internal = { types: [FILE_MOVE_DRAG_TYPE] };
    const mixed = { types: ['Files', FILE_MOVE_DRAG_TYPE] };
    const unrelated = { types: ['text/plain'] };

    assert.equal(isExternalFileDrag(external), true);
    assert.equal(isFileMoveDrag(external), false);
    assert.equal(isExternalFileDrag(internal), false);
    assert.equal(isFileMoveDrag(internal), true);
    assert.equal(isExternalFileDrag(mixed), false);
    assert.equal(isFileMoveDrag(mixed), true);
    assert.equal(isExternalFileDrag(unrelated), false);
    assert.equal(isFileMoveDrag(unrelated), false);
    assert.equal(isExternalFileDrag(null), false);
});

test('drag snapshots a multi-item selection, independent of later changes', () => {
    const selection = { mode: 'ids', ids: [4, 5] };
    const drag = snapshotFileDrag(3, selection);

    selection.ids.push(6);

    assert.deepEqual(drag.selection, { mode: 'ids', ids: [4, 5] });
    assert.equal(canDropFileSelection(drag, { id: 8, kind: 'child' }, 3), true);
    assert.equal(
        canDropFileSelection(drag, { id: 1, kind: 'ancestor' }, 3),
        true,
    );
    assert.equal(
        canDropFileSelection(drag, { id: 4, kind: 'child' }, 3),
        false,
    );
    assert.equal(
        canDropFileSelection(drag, { id: 3, kind: 'ancestor' }, 3),
        false,
    );
    assert.equal(
        canDropFileSelection(drag, { id: 8, kind: 'child' }, 9),
        false,
    );
});

test('folder-wide selections only move to an ancestor or an excluded child', () => {
    const selection = { mode: 'all', excludedIds: [9] };
    const drag = snapshotFileDrag(3, selection);

    selection.excludedIds.push(8);
    assert.equal(
        canDropFileSelection(drag, { id: 1, kind: 'ancestor' }, 3),
        true,
    );
    assert.equal(
        canDropFileSelection(drag, { id: 3, kind: 'ancestor' }, 3),
        false,
    );
    assert.equal(
        canDropFileSelection(drag, { id: 8, kind: 'child' }, 3),
        false,
    );
    assert.equal(canDropFileSelection(drag, { id: 9, kind: 'child' }, 3), true);
});

test('an empty explicit selection cannot move', () => {
    const drag = snapshotFileDrag(3, { mode: 'ids', ids: [] });
    assert.equal(
        canDropFileSelection(drag, { id: 8, kind: 'child' }, 3),
        false,
    );
});
