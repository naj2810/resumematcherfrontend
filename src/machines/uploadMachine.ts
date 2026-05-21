import { setup, assign, fromPromise } from 'xstate';
import api from '../services/api';

export const uploadMachine = setup({
    types: {
        context: {} as {
            file: File | null;
            errorMessage: string | null;
        },
        events: {} as
            | { type: 'SELECT_FILE'; file: File }
            | { type: 'UPLOAD' }
            | { type: 'RESET' },
    },
    actions: {
        assignFile: assign({
            file: ({ event }) => (event.type === 'SELECT_FILE' ? event.file : null),
            errorMessage: null
        }),
        assignError: assign({
            errorMessage: ({ event }) => (event as any).error.message || 'Upload failed'
        }),
        clearState: assign({
            file: null,
            errorMessage: null
        })
    },
    actors: {
        uploadService: fromPromise(async ({ input }: { input: { file: File | null } }) => {
            if (!input.file) throw new Error("No file selected");
            const formData = new FormData();
            formData.append('resume', input.file);
            const response = await api.post('/resumes/upload', formData);
            return response.data;
        })
    }
}).createMachine({
    id: 'upload',
    initial: 'idle',
    context: {
        file: null,
        errorMessage: null,
    },
    states: {
        idle: {
            on: {
                SELECT_FILE: {
                    actions: 'assignFile',
                    target: 'ready'
                }
            }
        },
        ready: {
            on: {
                UPLOAD: 'uploading',
                SELECT_FILE: {
                    actions: 'assignFile',
                },
                RESET: {
                    actions: 'clearState',
                    target: 'idle'
                }
            }
        },
        uploading: {
            invoke: {
                src: 'uploadService',
                input: ({ context }: any) => ({ file: context.file }),
                onDone: {
                    target: 'success',
                },
                onError: {
                    target: 'error',
                    actions: 'assignError'
                }
            }
        },
        success: {
            on: {
                RESET: {
                    actions: 'clearState',
                    target: 'idle'
                }
            }
        },
        error: {
            on: {
                SELECT_FILE: {
                    actions: 'assignFile',
                    target: 'ready'
                },
                RESET: {
                    actions: 'clearState',
                    target: 'idle'
                }
            }
        }
    }
});
