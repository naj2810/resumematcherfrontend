import { setup, assign, fromPromise } from 'xstate';
import api from '../services/api';

export type ChatMessage = {
    role: 'user' | 'assistant';
    content: string;
};

export const chatMachine = setup({
    types: {
        context: {} as {
            resumeId: string;
            messages: ChatMessage[];
            currentInput: string;
            error: string | null;
        },
        events: {} as
            | { type: 'OPEN_CHAT'; resumeId: string }
            | { type: 'CLOSE_CHAT' }
            | { type: 'CHANGE_INPUT'; value: string }
            | { type: 'SEND_MESSAGE' }
            | { type: 'RETRY' },
    },
    actions: {
        initChat: assign({
            resumeId: ({ event }) => (event.type === 'OPEN_CHAT' ? event.resumeId : ''),
            messages: [
                { role: 'assistant', content: "Hello! I have analyzed this resume. Ask me anything about the candidate's experience, skills, or qualifications." }
            ],
            currentInput: '',
            error: null
        }),
        cleanupChat: assign({
            resumeId: '',
            messages: [],
            currentInput: '',
            error: null
        }),
        updateInput: assign({
            currentInput: ({ event }) => (event.type === 'CHANGE_INPUT' ? event.value : '')
        }),
        appendUserMessage: assign({
            messages: ({ context }) => [...context.messages, { role: 'user' as const, content: context.currentInput }],
            currentInput: '' // Clear input
        }),
        appendAssistantMessage: assign({
            messages: ({ context, event }) => {
                const answer = (event as any).output.answer;
                return [...context.messages, { role: 'assistant' as const, content: answer }];
            }
        }),
        setError: assign({
            error: ({ event }) => (event as any).error.message || 'Failed to get a response.'
        })
    },
    actors: {
        chatService: fromPromise(async ({ input }: { input: { resumeId: string, messages: ChatMessage[] } }) => {
            const history = input.messages.slice(1);
            const userMessage = history[history.length - 1];
            
            const response = await api.post('/ai/chat', { 
                resumeId: input.resumeId,
                question: userMessage.content,
                history: history.slice(0, -1)
            });
            return response.data;
        })
    }
}).createMachine({
    id: 'chatMachine',
    initial: 'closed',
    context: {
        resumeId: '',
        messages: [],
        currentInput: '',
        error: null
    },
    states: {
        closed: {
            on: {
                OPEN_CHAT: {
                    target: 'idle',
                    actions: 'initChat'
                }
            }
        },
        idle: {
            on: {
                CLOSE_CHAT: {
                    target: 'closed',
                    actions: 'cleanupChat'
                },
                CHANGE_INPUT: {
                    actions: 'updateInput'
                },
                SEND_MESSAGE: {
                    guard: ({ context }) => context.currentInput.trim().length > 0,
                    target: 'fetching',
                    actions: 'appendUserMessage'
                }
            }
        },
        fetching: {
            invoke: {
                src: 'chatService',
                input: ({ context }: any) => ({ resumeId: context.resumeId, messages: context.messages }),
                onDone: {
                    target: 'idle',
                    actions: 'appendAssistantMessage'
                },
                onError: {
                    target: 'error',
                    actions: 'setError'
                }
            }
        },
        error: {
            on: {
                CLOSE_CHAT: {
                    target: 'closed',
                    actions: 'cleanupChat'
                },
                RETRY: {
                    target: 'fetching'
                }
            }
        }
    }
});
