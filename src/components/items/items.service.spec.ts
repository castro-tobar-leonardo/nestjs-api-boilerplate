import { NotFoundException } from '@nestjs/common';
import { Model } from 'mongoose';
import { LoggerService } from '../../common/logger/logger.service';
import { ItemsService } from './items.service';
import { ItemDocument } from './schemas/item.schema';

describe('ItemsService', () => {
  const loggerService = {
    name: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
  } as unknown as jest.Mocked<LoggerService>;
  const itemModel = jest.fn() as unknown as jest.Mocked<Model<ItemDocument>>;
  const find = jest.fn();
  const findById = jest.fn();
  let service: ItemsService;

  beforeEach(() => {
    jest.clearAllMocks();
    (itemModel as unknown as { find: jest.Mock }).find = find;
    (itemModel as unknown as { findById: jest.Mock }).findById = findById;
    service = new ItemsService(itemModel, loggerService);
  });

  it('creates and saves an item', async () => {
    const dto = { name: 'Laptop', category: 'electronics' };
    const savedItem = { _id: '507f1f77bcf86cd799439011', ...dto };
    (itemModel as unknown as jest.Mock).mockImplementation(() => ({
      save: jest.fn().mockResolvedValue(savedItem),
    }));

    await expect(service.create(dto)).resolves.toBe(savedItem);
  });

  it('lists all items', async () => {
    const items = [{ _id: '507f1f77bcf86cd799439011', name: 'Laptop', category: 'electronics' }];
    find.mockReturnValue({ exec: jest.fn().mockResolvedValue(items) });

    await expect(service.findAll()).resolves.toBe(items);
    expect(find).toHaveBeenCalled();
  });

  it('returns an item for a valid id', async () => {
    const item = { _id: '507f1f77bcf86cd799439011', name: 'Laptop', category: 'electronics' };
    findById.mockReturnValue({ exec: jest.fn().mockResolvedValue(item) });

    await expect(service.findById('507f1f77bcf86cd799439011')).resolves.toBe(item);
  });

  it('rejects an invalid object id', async () => {
    await expect(service.findById('invalid')).rejects.toBeInstanceOf(NotFoundException);
    expect(findById).not.toHaveBeenCalled();
  });

  it('rejects a valid id that does not exist', async () => {
    findById.mockReturnValue({ exec: jest.fn().mockResolvedValue(null) });

    await expect(service.findById('507f1f77bcf86cd799439011')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
