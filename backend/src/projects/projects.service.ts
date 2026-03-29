import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProjectDto } from './dto/create-project.dto';

@Injectable()
export class ProjectsService {
  constructor(private prisma: PrismaService) {}

  async create(createProjectDto: CreateProjectDto, userId: number) {
    return this.prisma.project.create({
      data: {
        ...createProjectDto,
        ownerId: userId,
      },
    });
  }

  async findAll(userId: number) {
    // Return projects owned by user or where user is an assignee of any task
    return this.prisma.project.findMany({
      where: {
        OR: [
          { ownerId: userId },
          { tasks: { some: { assigneeId: userId } } }
        ]
      },
      include: { owner: { select: { id: true, name: true, email: true } } }
    });
  }

  async findOne(id: number) {
    const project = await this.prisma.project.findUnique({
      where: { id },
      include: {
        tasks: { include: { assignee: { select: { name: true } } } },
        owner: { select: { name: true } }
      }
    });
    if (!project) throw new NotFoundException('Project not found');
    return project;
  }

  async remove(id: number, userId: number) {
    return this.prisma.project.deleteMany({
      where: { id, ownerId: userId }
    });
  }
}
