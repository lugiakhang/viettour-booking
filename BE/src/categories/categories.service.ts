import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, Repository } from 'typeorm';
import { Category, Region } from '../entities/category.entity.js';
import { Tour } from '../entities/tour.entity.js';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { UpdateCategoryDto } from './dto/update-category.dto.js';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
    @InjectRepository(Tour)
    private readonly tourRepository: Repository<Tour>,
    private readonly dataSource: DataSource,
  ) {}

  findAll(region?: Region) {
    return this.categoryRepository.find({
      where: region ? { region } : {},
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string) {
    const category = await this.categoryRepository.findOne({ where: { id } });
    if (!category) {
      throw new NotFoundException('Danh mục không tồn tại');
    }
    return category;
  }

  /**
   * Tên danh mục không được trùng (không phân biệt hoa thường) trong cùng khu vực. Không có
   * unique index (không đổi schema) nên kiểm tra trong giao dịch, tuần tự hóa các request cùng
   * khu vực bằng khóa tư vấn Postgres để hai POST song song không cùng lọt qua bước kiểm tra.
   */
  private async assertNameAvailable(
    manager: EntityManager,
    name: string,
    region: Region,
    excludeId?: string,
  ) {
    await manager.query('SELECT pg_advisory_xact_lock(hashtext($1))', [`categories:${region}`]);
    // So sánh bằng JS (không dùng LOWER trong SQL) để không phụ thuộc collation của DB với tiếng Việt.
    const wanted = name.trim().toLocaleLowerCase('vi');
    const sameRegion = await manager.getRepository(Category).find({ where: { region } });
    const duplicated = sameRegion.some(
      (c) => c.id !== excludeId && c.name.trim().toLocaleLowerCase('vi') === wanted,
    );
    if (duplicated) {
      throw new ConflictException('Danh mục này đã tồn tại');
    }
  }

  create(dto: CreateCategoryDto) {
    return this.dataSource.transaction(async (manager) => {
      await this.assertNameAvailable(manager, dto.name, dto.region);
      const category = manager.getRepository(Category).create(dto);
      return manager.getRepository(Category).save(category);
    });
  }

  update(id: string, dto: UpdateCategoryDto) {
    return this.dataSource.transaction(async (manager) => {
      const repo = manager.getRepository(Category);
      const category = await repo.findOne({ where: { id } });
      if (!category) {
        throw new NotFoundException('Danh mục không tồn tại');
      }
      const name = dto.name ?? category.name;
      const region = dto.region ?? category.region;
      await this.assertNameAvailable(manager, name, region, id);
      Object.assign(category, dto);
      return repo.save(category);
    });
  }

  async remove(id: string) {
    const category = await this.findOne(id);
    const tourCount = await this.tourRepository.count({
      where: { category: { id } },
    });
    if (tourCount > 0) {
      throw new BadRequestException('Không thể xóa danh mục đang có tour');
    }
    await this.categoryRepository.remove(category);
    return { message: 'Đã xóa danh mục' };
  }
}
