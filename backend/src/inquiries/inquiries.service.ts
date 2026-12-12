import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Inquiry, InquiryStatus } from './inquiry.entity';
import { CreateInquiryDto } from './dto/create-inquiry.dto';
import { UpdateInquiryDto } from './dto/update-inquiry.dto';

// Strip control characters; keep line breaks in messages
const clean = (v: string | undefined | null, keepNewlines = false) =>
  (v ?? '')
    .replace(keepNewlines ? /[\u0000-\u0009\u000B-\u001F\u007F]/g : /[\u0000-\u001F\u007F]/g, '')
    .trim();

@Injectable()
export class InquiriesService {
  constructor(
    @InjectRepository(Inquiry)
    private readonly repo: Repository<Inquiry>,
  ) {}

  async create(dto: CreateInquiryDto) {
    const inquiry = this.repo.create({
      name: clean(dto.name),
      email: clean(dto.email).toLowerCase(),
      phone: clean(dto.phone) || null,
      service: clean(dto.service) || null,
      location: clean(dto.location) || null,
      message: clean(dto.message, true),
      projectSlug: clean(dto.projectSlug) || null,
      status: 'new',
    });
    const saved = await this.repo.save(inquiry);
    return { id: saved.id, received: true };
  }

  async list(filters: { status?: string; q?: string }) {
    const qb = this.repo.createQueryBuilder('i').orderBy('i.createdAt', 'DESC');
    if (filters.status && filters.status !== 'all') {
      qb.andWhere('i.status = :status', { status: filters.status });
    }
    if (filters.q?.trim()) {
      qb.andWhere(
        '(i.name ILIKE :q OR i.email ILIKE :q OR i.message ILIKE :q OR i.location ILIKE :q)',
        { q: `%${filters.q.trim().replace(/[%_]/g, '')}%` },
      );
    }
    return qb.take(500).getMany();
  }

  async counts(): Promise<Record<InquiryStatus | 'all', number>> {
    const rows = await this.repo
      .createQueryBuilder('i')
      .select('i.status', 'status')
      .addSelect('COUNT(*)::int', 'count')
      .groupBy('i.status')
      .getRawMany<{ status: InquiryStatus; count: number }>();
    const out = { all: 0, new: 0, in_progress: 0, replied: 0, archived: 0 };
    for (const r of rows) {
      out[r.status] = r.count;
      out.all += r.count;
    }
    return out;
  }

  async update(id: string, dto: UpdateInquiryDto) {
    const inquiry = await this.repo.findOne({ where: { id } });
    if (!inquiry) throw new NotFoundException('Inquiry not found');
    if (dto.status) inquiry.status = dto.status;
    if (dto.note !== undefined) inquiry.note = clean(dto.note, true);
    return this.repo.save(inquiry);
  }

  async remove(id: string) {
    const inquiry = await this.repo.findOne({ where: { id } });
    if (!inquiry) throw new NotFoundException('Inquiry not found');
    await this.repo.remove(inquiry);
    return { deleted: true, id };
  }
}
