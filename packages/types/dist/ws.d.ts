interface SendChannelMessage {
    type: "channel:message:send";
    payload: {
        channelId: string;
        content: string;
        tempId: string;
    };
}
interface JoinChannel {
    type: "channel:join";
    payload: {
        channelId: string;
        token: string;
    };
}
interface LeaveChannel {
    type: "channel:leave";
    payload: {
        channelId: string;
    };
}
export type ClientToServerMessage = SendChannelMessage | JoinChannel | LeaveChannel;
interface NewMessage {
    type: "channel:message:new";
    payload: {
        tempId: string;
        data: {
            id: string;
            channelId: string | null;
            content: string;
            createdAt: string;
            updatedAt: string;
            authorId: string;
            conversationId: string | null;
            sender: {
                id: string;
                nickname: string;
                bio: string;
                avatarUrl: string | null;
                userId: string;
            };
        };
    };
}
export type ServerToClientMessage = NewMessage;
export {};
