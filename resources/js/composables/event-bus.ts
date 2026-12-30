import mitt from 'mitt';

export const FILE_UPLOAD_STARTED = 'FILE_UPLOAD_STARTED';
export const SHOW_ERROR_DIALOG = 'SHOW_ERROR_DIALOG';
export const SHOW_NOTIFICATION = 'SHOW_NOTIFICATION';

type AppEvents = {
    [FILE_UPLOAD_STARTED]: FileList | File[];
    [SHOW_ERROR_DIALOG]: unknown;
    [SHOW_NOTIFICATION]: { type: 'success' | 'error'; message: string };
};

export const emitter = mitt<AppEvents>();

export function showSuccessNotification(message: string) {
    emitter.emit(SHOW_NOTIFICATION, { type: 'success', message });
}

export function showErrorNotification(message: string) {
    emitter.emit(SHOW_NOTIFICATION, { type: 'error', message });
}
