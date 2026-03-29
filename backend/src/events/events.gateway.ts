import { WebSocketGateway, WebSocketServer, SubscribeMessage, MessageBody } from '@nestjs/websockets';
import { Server } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class EventsGateway {
  @WebSocketServer()
  server: Server;

  emitTaskUpdate(taskId: number, status: string) {
    this.server.emit('taskUpdated', { taskId, status });
  }

  emitNewComment(taskId: number, commentId: number) {
    this.server.emit('newComment', { taskId, commentId });
  }
}
