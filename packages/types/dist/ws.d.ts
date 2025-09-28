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
interface SendConversationMessage {
    type: "conversation:message:send";
    payload: {
        conversationId: string;
        content: string;
        tempId: string;
    };
}
interface JoinConversation {
    type: "conversation:join";
    payload: {
        conversationId: string;
        token: string;
    };
}
interface LeaveConversation {
    type: "conversation:leave";
    payload: {
        conversationId: string;
    };
}
export type ClientToServerMessage = SendChannelMessage | JoinChannel | LeaveChannel | SendConversationMessage | JoinConversation | LeaveConversation;
type MessageData = {
    id: string;
    content: string;
    createdAt: string;
    updatedAt: string;
    authorId: string;
    sender: {
        id: string;
        nickname: string;
        bio: string;
        avatarUrl: string | null;
        userId: string;
    };
};
export interface ChannelMessagePayload {
    tempId: string;
    data: MessageData & {
        channelId: string;
        conversationId: null;
    };
}
export interface ConversationMessagePayload {
    tempId: string;
    data: MessageData & {
        conversationId: string;
        channelId: null;
    };
}
interface NewChannelMessage {
    type: "channel:message:new";
    payload: ChannelMessagePayload;
}
interface NewConversationMessage {
    type: "conversation:message:new";
    payload: ConversationMessagePayload;
}
export type ServerToClientMessage = NewChannelMessage | NewConversationMessage;
export {};
