import {
  Inject,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { InjectModel } from '@nestjs/mongoose';
import { Model, isValidObjectId } from 'mongoose';
import { Product, ProductDocument } from './schemas/product.schema';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
  private readonly logger = new Logger(ProductsService.name);
  private readonly LIST_CACHE_KEY = 'products:all';

  constructor(
    @InjectModel(Product.name)
    private readonly productModel: Model<ProductDocument>,
    // Session 3 (Caching): inject the cache manager to cache read queries.
    @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
  ) {}

  async create(dto: CreateProductDto): Promise<ProductDocument> {
    const product = await this.productModel.create(dto);
    await this.invalidateListCache();
    return product;
  }

  async findAll(): Promise<Product[]> {
    // Try the cache first (manual caching pattern).
    const cached = await this.cacheManager.get<Product[]>(this.LIST_CACHE_KEY);
    if (cached) {
      this.logger.debug('Products list served from CACHE');
      return cached;
    }

    this.logger.debug('Products list served from DATABASE');
    const products = await this.productModel.find().sort({ createdAt: -1 }).exec();
    await this.cacheManager.set(this.LIST_CACHE_KEY, products);
    return products;
  }

  async findOne(id: string): Promise<ProductDocument> {
    this.ensureValidId(id);
    const product = await this.productModel.findById(id).exec();
    if (!product) {
      throw new NotFoundException(`Product ${id} not found`);
    }
    return product;
  }

  async update(id: string, dto: UpdateProductDto): Promise<ProductDocument> {
    this.ensureValidId(id);
    const product = await this.productModel
      .findByIdAndUpdate(id, dto, { new: true, runValidators: true })
      .exec();
    if (!product) {
      throw new NotFoundException(`Product ${id} not found`);
    }
    await this.invalidateListCache();
    return product;
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    this.ensureValidId(id);
    const result = await this.productModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException(`Product ${id} not found`);
    }
    await this.invalidateListCache();
    return { deleted: true };
  }

  private ensureValidId(id: string) {
    if (!isValidObjectId(id)) {
      throw new NotFoundException(`Invalid product id: ${id}`);
    }
  }

  private async invalidateListCache() {
    await this.cacheManager.del(this.LIST_CACHE_KEY);
  }
}
