import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EventsGateway } from '../events/events.gateway';
import { CreateTaskDto, UpdateTaskStatusDto } from './dto/task.dto';

@Injectable()
export class TasksService {
  constructor(
    private prisma: PrismaService,
    private events: EventsGateway
  ) {}

  async create(createTaskDto: CreateTaskDto) {
    const task = await this.prisma.task.create({
      data: createTaskDto,
    });
    return task;
  }

  async updateStatus(id: number, dto: UpdateTaskStatusDto) {
    const task = await this.prisma.task.update({
      where: { id },
      data: { status: dto.status },
    });
    // Emit websocket event
    this.events.emitTaskUpdate(id, dto.status);
    return task;
  }

  async findAllByProject(projectId: number) {
    return this.prisma.task.findMany({
      where: { projectId },
      include: { assignee: { select: { id: true, name: true } } }
    });
  }

  async remove(id: number) {
    return this.prisma.task.delete({ where: { id } });
  }
}
