import { Injectable } from '@nestjs/common';
import { LoggerService } from '../../common/logger/logger.service';
import { CreateItemDto } from './dto/create-item.dto';
import { ItemsService } from './items.service';
import { ItemDocument } from './schemas/item.schema';

@Injectable()
export class ItemsHandler {
  constructor(
    private readonly _itemsService: ItemsService,
    private readonly _loggerService: LoggerService,
  ) {
    this._loggerService.name(ItemsHandler.name);
  }

  public async createItem(dto: CreateItemDto): Promise<ItemDocument> {
    this._loggerService.info(`${ItemsHandler.name} - [createItem] - Orquestando creación`);
    return this._itemsService.create(dto);
  }

  public async listItems(): Promise<ItemDocument[]> {
    this._loggerService.info(`${ItemsHandler.name} - [listItems] - Orquestando listado`);
    return this._itemsService.findAll();
  }

  public async getItemById(id: string): Promise<ItemDocument> {
    this._loggerService.info(`${ItemsHandler.name} - [getItemById] - Orquestando búsqueda por id: ${id}`);
    return this._itemsService.findById(id);
  }
}