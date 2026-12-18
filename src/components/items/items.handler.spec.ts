import { LoggerService } from '../../common/logger/logger.service';
import { ItemsHandler } from './items.handler';
import { ItemsService } from './items.service';

describe('ItemsHandler', () => {
  const item = { _id: '507f1f77bcf86cd799439011', name: 'Laptop', category: 'electronics' };
  const itemsService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findById: jest.fn(),
  } as unknown as jest.Mocked<ItemsService>;
  const loggerService = {
    name: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
  } as unknown as jest.Mocked<LoggerService>;
  let handler: ItemsHandler;

  beforeEach(() => {
    jest.clearAllMocks();
    handler = new ItemsHandler(itemsService, loggerService);
  });

  it('delegates item creation', async () => {
    const dto = { name: 'Laptop', category: 'electronics' };
    itemsService.create.mockResolvedValue(item);

    await expect(handler.createItem(dto)).resolves.toBe(item);
    expect(itemsService.create).toHaveBeenCalledWith(dto);
  });

  it('delegates item listing', async () => {
    itemsService.findAll.mockResolvedValue([item]);

    await expect(handler.listItems()).resolves.toEqual([item]);
  });

  it('delegates item lookup', async () => {
    itemsService.findById.mockResolvedValue(item);

    await expect(handler.getItemById(item._id)).resolves.toBe(item);
    expect(itemsService.findById).toHaveBeenCalledWith(item._id);
  });
});
