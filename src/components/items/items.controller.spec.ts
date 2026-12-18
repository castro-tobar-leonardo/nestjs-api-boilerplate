import { LoggerService } from '../../common/logger/logger.service';
import { ItemsController } from './items.controller';
import { ItemsHandler } from './items.handler';

describe('ItemsController', () => {
  const item = { _id: '507f1f77bcf86cd799439011', name: 'Laptop', category: 'electronics' };
  const itemsHandler = {
    createItem: jest.fn(),
    listItems: jest.fn(),
    getItemById: jest.fn(),
  } as unknown as jest.Mocked<ItemsHandler>;
  const loggerService = {
    name: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
  } as unknown as jest.Mocked<LoggerService>;
  let controller: ItemsController;

  beforeEach(() => {
    jest.clearAllMocks();
    controller = new ItemsController(itemsHandler, loggerService);
  });

  it('delegates item creation', async () => {
    const dto = { name: 'Laptop', category: 'electronics' };
    itemsHandler.createItem.mockResolvedValue(item);

    await expect(controller.create(dto)).resolves.toBe(item);
    expect(itemsHandler.createItem).toHaveBeenCalledWith(dto);
  });

  it('delegates item listing', async () => {
    itemsHandler.listItems.mockResolvedValue([item]);

    await expect(controller.findAll()).resolves.toEqual([item]);
  });

  it('delegates item lookup', async () => {
    itemsHandler.getItemById.mockResolvedValue(item);

    await expect(controller.findOne(item._id)).resolves.toBe(item);
    expect(itemsHandler.getItemById).toHaveBeenCalledWith(item._id);
  });
});
