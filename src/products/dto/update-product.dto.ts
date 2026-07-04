import { PartialType } from '@nestjs/mapped-types';
import { CreateProductDto } from './create-product.dto';

/**
 * All fields optional for updates — reuses the create DTO's validation rules.
 */
export class UpdateProductDto extends PartialType(CreateProductDto) {}
