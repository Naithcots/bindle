interface JoinRoom {
    type: "room:join";
    payload: {
        type: "channel" | "conversation";
        id: string;
    };
}
interface LeaveRoom {
    type: "room:leave";
    payload: {
        type: "channel" | "conversation";
        id: string;
    };
}
export type ClientToServerMessage = JoinRoom | LeaveRoom;
type MessageData = {
    id: string;
    content: string;
    createdAt: string;
    updatedAt: string;
    authorId: string;
    channelId: string | null;
    conversationId: string | null;
    attachments: {
        id: string;
        url: string;
        mimeType: string;
        size: number;
    }[];
    sender: {
        nickname: string;
        avatarUrl: string | null;
    };
};
export interface RoomMessagePayload {
    tempId: string;
    data: MessageData;
}
export interface RoomMessage {
    type: "room:new-message" | "room:update-message" | "room:delete-message";
    payload: RoomMessagePayload;
}
export type ServerToClientMessage = RoomMessage;
export {};
