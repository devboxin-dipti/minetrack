import { Op } from 'sequelize';
import {
  CasingPercentMaster,
  ItemMaster,
  MachineTruckMaster,
  Site,
  StaffMaster,
  TyreMaster,
  WorkMaster,
} from '../models';

export const sites = {
  list: () => Site.findAll({ order: [['name', 'ASC']] }),
  get: (id: number) => Site.findByPk(id),
  create: (data: { name: string; type: 'mines' | 'crusher' | 'kechar'; address?: string | null }) =>
    Site.create(data),
  update: (
    id: number,
    data: Partial<{ name: string; type: 'mines' | 'crusher' | 'kechar'; address: string | null }>
  ) => Site.update(data, { where: { id } }),
  remove: (id: number) => Site.destroy({ where: { id } }),
};

export const staff = {
  list: (siteId: number) => StaffMaster.findAll({ where: { siteId }, order: [['name', 'ASC']] }),
  get: (id: number) => StaffMaster.findByPk(id),
  create: (data: {
    siteId: number;
    name: string;
    fatherName?: string | null;
    aadharNumber?: string | null;
    address?: string | null;
    licenseNumber?: string | null;
    licenseValidity?: string | null;
    licenseScanUrl?: string | null;
    aadharScanUrl?: string | null;
    role?: string;
  }) => StaffMaster.create(data),
  update: (id: number, data: Record<string, unknown>) => StaffMaster.update(data, { where: { id } }),
  remove: (id: number) => StaffMaster.destroy({ where: { id } }),
};

export const machines = {
  list: (siteId: number) =>
    MachineTruckMaster.findAll({ where: { siteId }, order: [['name', 'ASC']] }),
  get: (id: number) => MachineTruckMaster.findByPk(id),
  create: (data: Record<string, unknown>) => MachineTruckMaster.create(data),
  update: (id: number, data: Record<string, unknown>) =>
    MachineTruckMaster.update(data, { where: { id } }),
  remove: (id: number) => MachineTruckMaster.destroy({ where: { id } }),
};

export const items = {
  list: () => ItemMaster.findAll({ order: [['name', 'ASC']] }),
  get: (id: number) => ItemMaster.findByPk(id),
  create: (data: { name: string; openingStock?: number }) =>
    ItemMaster.create({ name: data.name, openingStock: data.openingStock ?? 0 }),
  update: (id: number, data: Partial<{ name: string; openingStock: number }>) =>
    ItemMaster.update(data, { where: { id } }),
  remove: (id: number) => ItemMaster.destroy({ where: { id } }),
};

export const tyres = {
  list: (vehicleId?: number) =>
    TyreMaster.findAll({
      ...(vehicleId != null ? { where: { vehicleId } } : {}),
      order: [['id', 'DESC']],
    }),
  get: (id: number) => TyreMaster.findByPk(id),
  create: (data: Record<string, unknown>) => TyreMaster.create(data),
  update: (id: number, data: Record<string, unknown>) => TyreMaster.update(data, { where: { id } }),
  remove: (id: number) => TyreMaster.destroy({ where: { id } }),
};

export const casingPercent = {
  list: () => CasingPercentMaster.findAll({ order: [['itemName', 'ASC']] }),
  get: (id: number) => CasingPercentMaster.findByPk(id),
  create: (data: { itemName: string; percentValue: number }) => CasingPercentMaster.create(data),
  update: (id: number, data: Partial<{ itemName: string; percentValue: number }>) =>
    CasingPercentMaster.update(data, { where: { id } }),
  remove: (id: number) => CasingPercentMaster.destroy({ where: { id } }),
};

export const work = {
  list: (siteId?: number | null) =>
    WorkMaster.findAll({
      where:
        siteId != null
          ? { active: true, [Op.or]: [{ siteId: null }, { siteId }] }
          : { active: true },
      order: [['sortOrder', 'ASC'], ['name', 'ASC']],
    }),
  get: (id: number) => WorkMaster.findByPk(id),
  create: (data: Record<string, unknown>) => WorkMaster.create(data),
  update: (id: number, data: Record<string, unknown>) => WorkMaster.update(data, { where: { id } }),
  remove: (id: number) => WorkMaster.destroy({ where: { id } }),
};
