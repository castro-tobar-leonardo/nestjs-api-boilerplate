import { Body, Controller, Get, HttpCode, Param, Post } from '@nestjs/common';
import { LoggerService } from '../../common/logger/logger.service';
import { CreateItemDto } from './dto/create-item.dto';
import { ItemsHandler } from './items.handler';
import { ItemDocument } from './schemas/item.schema';

@Controller('items')
export class ItemsController {
  constructor(
    private readonly _itemsHandler: ItemsHandler,
    private readonly _loggerService: LoggerService,
  ) {
    this._loggerService.name(ItemsController.name);
  }

  @Post()
  @HttpCode(201)
  public async create(@Body() body: CreateItemDto): Promise<ItemDocument> {
    this._loggerService.info(`${ItemsController.name} - [create] - Init controller`);
    return this._itemsHandler.createItem(body);
  }

  @Get()
  @HttpCode(200)
  public async findAll(): Promise<ItemDocument[]> {
    this._loggerService.info(`${ItemsController.name} - [findAll] - Init controller`);
    return this._itemsHandler.listItems();
  }

  @Get(':id')
  @HttpCode(200)
  public async findOne(@Param('id') id: string): Promise<ItemDocument> {
    this._loggerService.info(`${ItemsController.name} - [findOne] - Init controller con id: ${id}`);
    return this._itemsHandler.getItemById(id);
  }
}