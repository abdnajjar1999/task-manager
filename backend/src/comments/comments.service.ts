import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCommentDto } from './dto/comment.dto';
import { EventsGateway } from '../events/events.gateway';

@Injectable()
export class CommentsService {
  constructor(
    private prisma: PrismaService,
    private events: EventsGateway
  ) {}

  async create(createCommentDto: CreateCommentDto, authorId: number) {
    const comment = await this.prisma.comment.create({
      data: {
        ...createCommentDto,
        authorId,
      },
      include: { author: { select: { name: true } } }
    });

    this.events.emitNewComment(comment.taskId, comment.id);
    return comment;
  }

  async findAllByTask(taskId: number) {
    return this.prisma.comment.findMany({
      where: { taskId },
      include: { author: { select: { id: true, name: true, email: true } } },
      orderBy: { createdAt: 'asc' }
    });
  }

  async remove(id: number, authorId: number) {
    return this.prisma.comment.deleteMany({
      where: { id, authorId }
    });
  }
}
