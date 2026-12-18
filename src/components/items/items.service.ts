import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model } from 'mongoose';
import { LoggerService } from '../../common/logger/logger.service';
import { CreateItemDto } from './dto/create-item.dto';
import { Item, ItemDocument } from './schemas/item.schema';

@Injectable()
export class ItemsService {
  constructor(
    @InjectModel(Item.name) private readonly _itemModel: Model<ItemDocument>,
    private readonly _loggerService: LoggerService,
  ) {
    this._loggerService.name(ItemsService.name);
  }

  public async create(dto: CreateItemDto): Promise<ItemDocument> {
    this._loggerService.info(`${ItemsService.name} - [create] - Guardando item: ${dto.name}`);
    const created = new this._itemModel(dto);
    return created.save();
  }

  public async findAll(): Promise<ItemDocument[]> {
    this._loggerService.info(`${ItemsService.name} - [findAll] - Consultando items`);
    return this._itemModel.find().exec();
  }

  public async findById(id: string): Promise<ItemDocument> {
    this._loggerService.info(`${ItemsService.name} - [findById] - Buscando item con id: ${id}`);

    if (!isValidObjectId(id)) {
      throw new NotFoundException(`Item con id ${id} no encontrado`);
    }

    const item = await this._itemModel.findById(id).exec();
    if (!item) {
      throw new NotFoundException(`Item con id ${id} no encontrado`);
    }

    return item;
  }
}