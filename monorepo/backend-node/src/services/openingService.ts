import { Op } from 'sequelize';
import {
  CrusherSiteReport,
  DieselTankerReport,
  ItemMaster,
  MachineTruckMaster,
  MachineWorkReport,
  MaintenanceReport,
  VehicleWorkReport,
} from '../models';
import { previousDayIso } from '../utils/dates';

export async function getVehicleOpeningReading(vehicleId: number, date: string): Promise<number> {
  const prev = previousDayIso(date);
  const row = await VehicleWorkReport.findOne({
    where: { vehicleId, date: prev },
    order: [['id', 'DESC']],
  });
  if (row?.closingReading != null) {
    return Number(row.closingReading);
  }
  const m = await MachineTruckMaster.findByPk(vehicleId);
  if (m?.openingReading != null) {
    return Number(m.openingReading);
  }
  return 0;
}

export async function getMachineOpeningReading(machineId: number, date: string): Promise<number> {
  const prev = previousDayIso(date);
  const row = await MachineWorkReport.findOne({
    where: { machineId, date: prev },
    order: [['id', 'DESC']],
  });
  if (row?.closingReading != null) {
    return Number(row.closingReading);
  }
  const m = await MachineTruckMaster.findByPk(machineId);
  if (m?.openingReading != null) {
    return Number(m.openingReading);
  }
  return 0;
}

/** Opening stock for an item at a site: previous crusher report balance or item master default. */
export async function getItemOpeningStock(
  itemId: number,
  siteId: number,
  date: string
): Promise<{ opening: number; itemName: string }> {
  const item = await ItemMaster.findByPk(itemId);
  if (!item) {
    throw new Error('ITEM_NOT_FOUND');
  }
  const prev = await CrusherSiteReport.findOne({
    where: { siteId, date: { [Op.lt]: date } },
    order: [['date', 'DESC']],
  });
  if (prev?.stockInfo && typeof prev.stockInfo === 'object') {
    const stock = prev.stockInfo as Record<string, { balance?: number | string }>;
    const row = stock[item.name];
    if (row && row.balance != null) {
      return { opening: Number(row.balance), itemName: item.name };
    }
  }
  return { opening: Number(item.openingStock), itemName: item.name };
}

export async function getDieselTankerOpeningStock(siteId: number, date: string): Promise<number> {
  const prev = await DieselTankerReport.findOne({
    where: { siteId, date: { [Op.lt]: date } },
    order: [['date', 'DESC']],
  });
  if (prev?.closingStock != null) {
    return Number(prev.closingStock);
  }
  return 0;
}

export async function getMaintenanceOpeningStock(
  vehicleId: number,
  oilType: string,
  date: string
): Promise<number> {
  const prev = await MaintenanceReport.findOne({
    where: {
      vehicleId,
      oilType: oilType as never,
      date: { [Op.lt]: date },
    },
    order: [['date', 'DESC']],
  });
  if (prev?.balance != null) {
    return Number(prev.balance);
  }
  return 0;
}
