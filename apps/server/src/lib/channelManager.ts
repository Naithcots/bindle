import type {
  ChannelMessagePayload,
  ServerToClientMessage,
} from "@repo/types/ws";
import type WebSocket from "ws";

class ChannelManager {
  private channels: Map<string, Set<WebSocket>> = new Map();

  subscribe(channelId: string, socket: WebSocket) {
    if (!this.channels.has(channelId)) {
      this.channels.set(channelId, new Set());
    }
    if (!this.channels.get(channelId)?.has(socket)) {
      this.channels.get(channelId)?.add(socket);
      console.log(
        `Subscribed to channel ${channelId}. Total subscribers: ${this.channels.get(channelId)?.size}`,
      );
    }
  }

  unsubscribe(channelId: string, socket: WebSocket) {
    this.channels.get(channelId)?.delete(socket);
    if (this.channels.get(channelId)?.size === 0) {
      this.channels.delete(channelId);
    }
    console.log(
      `Unsubscribed from channel ${channelId}. Total subscribers: ${this.channels.get(channelId)?.size}`,
    );
  }

  unsubscribeAll(socket: WebSocket) {
    this.channels.forEach((sockets, channelId) => {
      if (sockets.has(socket)) {
        this.unsubscribe(channelId, socket);
      }
      if (sockets.size === 0) {
        this.channels.delete(channelId);
      }
    });
    console.log("Unsubscribed from all channels.");
  }

  broadcast(channelId: string, payload: ChannelMessagePayload) {
    const data: ServerToClientMessage = {
      type: "channel:message:new",
      payload,
    };
    this.channels.get(channelId)?.forEach((socket) => {
      socket.send(JSON.stringify(data));
    });
    console.log(
      `Broadcasted message to channel ${channelId}, ${this.channels.get(channelId)?.size} subscribers.`,
    );
  }

  printSubscribers(channelId: string) {
    const subscribers = this.channels.get(channelId);
    if (subscribers) {
      console.log(`Subscribers for channel ${channelId}:`);
      subscribers.forEach((socket) => {
        console.log(`- ${socket}`);
      });
    } else {
      console.log(`No subscribers for channel ${channelId}`);
    }
  }
}

export default new ChannelManager();
