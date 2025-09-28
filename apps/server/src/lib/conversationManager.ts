import type {
  ConversationMessagePayload,
  ServerToClientMessage,
} from "@repo/types/ws";
import type WebSocket from "ws";

class ConversationManager {
  private conversations: Map<string, Set<WebSocket>> = new Map();

  subscribe(conversationId: string, socket: WebSocket) {
    if (!this.conversations.has(conversationId)) {
      this.conversations.set(conversationId, new Set());
    }
    if (!this.conversations.get(conversationId)?.has(socket)) {
      this.conversations.get(conversationId)?.add(socket);
      console.log(
        `Subscribed to conversation ${conversationId}. Total subscribers: ${this.conversations.get(conversationId)?.size}`,
      );
    }
  }

  unsubscribe(conversationId: string, socket: WebSocket) {
    this.conversations.get(conversationId)?.delete(socket);
    if (this.conversations.get(conversationId)?.size === 0) {
      this.conversations.delete(conversationId);
    }
    console.log(
      `Unsubscribed from conversation ${conversationId}. Total subscribers: ${this.conversations.get(conversationId)?.size}`,
    );
  }

  unsubscribeAll(socket: WebSocket) {
    this.conversations.forEach((sockets, conversationId) => {
      if (sockets.has(socket)) {
        this.unsubscribe(conversationId, socket);
      }
      if (sockets.size === 0) {
        this.conversations.delete(conversationId);
      }
    });
    console.log("Unsubscribed from all conversations.");
  }

  broadcast(conversationId: string, payload: ConversationMessagePayload) {
    const data: ServerToClientMessage = {
      type: "conversation:message:new",
      payload,
    };
    this.conversations.get(conversationId)?.forEach((socket) => {
      socket.send(JSON.stringify(data));
    });
    console.log(
      `Broadcasted message to conversation ${conversationId}, ${this.conversations.get(conversationId)?.size} subscribers.`,
    );
  }

  printSubscribers(conversationId: string) {
    const subscribers = this.conversations.get(conversationId);
    if (subscribers) {
      console.log(`Subscribers for conversation ${conversationId}:`);
      subscribers.forEach((socket) => {
        console.log(`- ${socket}`);
      });
    } else {
      console.log(`No subscribers for conversation ${conversationId}`);
    }
  }
}

export default new ConversationManager();
