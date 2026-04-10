import { Transaction } from 'sequelize';
import {
  CrusherSiteReport,
  DieselTankerReport,
  MachineTruckMaster,
  MachineWorkReport,
  MaintenanceReport,
  MinesDailyReport,
  sequelize,
  StaffAttendance,
  VehicleWorkReport,
} from '../models';
import {
  getDieselTankerOpeningStock,
  getMaintenanceOpeningStock,
  getMachineOpeningReading,
  getVehicleOpeningReading,
} from './openingService';
import { generateDailyReportPdf } from './pdfService';

function num(v: unknown, fallback = 0): number {
  if (v === null || v === undefined || v === '') return fallback;
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function calcVehicleDerived(opening: number, closing: number | null, dieselQty: number | null) {
  const totalRunning = closing != null ? closing - opening : null;
  const dieselAvg =
    totalRunning != null && totalRunning > 0 && dieselQty != null ? dieselQty / totalRunning : null;
  return { totalRunning, dieselAvg };
}

async function afterSavePdf(siteId: number, date: string): Promise<void> {
  try {
    await generateDailyReportPdf({ siteId, date });
  } catch {
    /* PDF optional if Chrome path missing */
  }
}

export async function listAttendance(siteId: number, date: string) {
  return StaffAttendance.findAll({
    where: { siteId, date },
    order: [['staffId', 'ASC']],
  });
}

export async function saveAttendance(
  siteId: number,
  date: string,
  shift: 'day' | 'night',
  rows: { staffId: number; status: 'P' | 'A' | 'H' | 'N' }[],
  userId: number
) {
  await sequelize.transaction(async (t: Transaction) => {
    for (const r of rows) {
      const existing = await StaffAttendance.findOne({
        where: { siteId, date, shift, staffId: r.staffId },
        transaction: t,
      });
      if (existing) {
        await existing.update({ status: r.status, createdBy: userId }, { transaction: t });
      } else {
        await StaffAttendance.create(
          {
            siteId,
            date,
            shift,
            staffId: r.staffId,
            status: r.status,
            createdBy: userId,
          },
          { transaction: t }
        );
      }
    }
  });
  await afterSavePdf(siteId, date);
  return { ok: true };
}

export async function listVehicleWork(siteId: number, date: string) {
  return VehicleWorkReport.findAll({ where: { siteId, date }, order: [['vehicleId', 'ASC']] });
}

export async function upsertVehicleWork(
  siteId: number,
  date: string,
  shift: 'day' | 'night',
  vehicleId: number,
  body: {
    driverId?: number | null;
    closingReading?: number | null;
    dieselQty?: number | null;
    dieselAtReading?: number | null;
    workMasterId?: number | null;
    workTop?: string | null;
    remark?: string | null;
    maintenanceNotes?: string | null;
  },
  userId: number
) {
  const opening = await getVehicleOpeningReading(vehicleId, date);
  const closing = body.closingReading != null ? num(body.closingReading) : null;
  const dieselQty = body.dieselQty != null ? num(body.dieselQty) : null;
  const { totalRunning, dieselAvg } = calcVehicleDerived(opening, closing, dieselQty);
  const existing = await VehicleWorkReport.findOne({ where: { siteId, date, shift, vehicleId } });
  const payload = {
    siteId,
    date,
    shift,
    vehicleId,
    driverId: body.driverId ?? null,
    openingReading: opening,
    closingReading: closing,
    totalRunning,
    dieselQty,
    dieselAtReading: body.dieselAtReading != null ? num(body.dieselAtReading) : null,
    dieselAvg,
    workMasterId: body.workMasterId ?? null,
    workTop: body.workTop ?? null,
    remark: body.remark ?? null,
    maintenanceNotes: body.maintenanceNotes ?? null,
    createdBy: userId,
  };
  const row = existing ? await existing.update(payload) : await VehicleWorkReport.create(payload);
  await afterSavePdf(siteId, date);
  return row;
}

export async function listMachineWork(siteId: number, date: string) {
  return MachineWorkReport.findAll({ where: { siteId, date }, order: [['machineId', 'ASC']] });
}

export async function upsertMachineWork(
  siteId: number,
  date: string,
  shift: 'day' | 'night',
  machineId: number,
  body: Record<string, unknown>,
  userId: number
) {
  const opening = await getMachineOpeningReading(machineId, date);
  const closing = body.closingReading != null ? num(body.closingReading) : null;
  const dieselQty = body.dieselQty != null ? num(body.dieselQty) : null;
  const { totalRunning, dieselAvg } = calcVehicleDerived(opening, closing, dieselQty);
  const existing = await MachineWorkReport.findOne({ where: { siteId, date, shift, machineId } });
  const payload = {
    siteId,
    date,
    shift,
    machineId,
    driverId: (body.driverId as number) ?? null,
    openingReading: opening,
    closingReading: closing,
    totalRunning,
    dieselQty,
    dieselAtReading: body.dieselAtReading != null ? num(body.dieselAtReading) : null,
    dieselAvg,
    workDetails: body.workDetails ?? null,
    khadamWork: body.khadamWork ?? null,
    kecharWork: body.kecharWork ?? null,
    compressorWork: body.compressorWork ?? null,
    maintenanceNotes: (body.maintenanceNotes as string) ?? null,
    createdBy: userId,
  };
  const row = existing ? await existing.update(payload) : await MachineWorkReport.create(payload);
  await afterSavePdf(siteId, date);
  return row;
}

export async function getMinesDaily(siteId: number, date: string) {
  return MinesDailyReport.findOne({ where: { siteId, date } });
}

export async function upsertMinesDaily(
  siteId: number,
  date: string,
  body: Record<string, unknown>,
  userId: number
) {
  const existing = await MinesDailyReport.findOne({ where: { siteId, date } });
  const payload = {
    siteId,
    date,
    maleLabour: body.maleLabour != null ? num(body.maleLabour) : null,
    femaleLabour: body.femaleLabour != null ? num(body.femaleLabour) : null,
    totalBlastSmallHoles: body.totalBlastSmallHoles != null ? num(body.totalBlastSmallHoles) : null,
    totalBlastBigHoles: body.totalBlastBigHoles != null ? num(body.totalBlastBigHoles) : null,
    gunpowderStock: body.gunpowderStock ?? null,
    dieselInfo: body.dieselInfo ?? null,
    boulderStockMines: body.boulderStockMines != null ? num(body.boulderStockMines) : null,
    boulderStockPlat: body.boulderStockPlat != null ? num(body.boulderStockPlat) : null,
    otherWorkNotes: (body.otherWorkNotes as string) ?? null,
    createdBy: userId,
  };
  const row = existing ? await existing.update(payload) : await MinesDailyReport.create(payload);
  await afterSavePdf(siteId, date);
  return row;
}

export async function getCrusherSite(siteId: number, date: string) {
  return CrusherSiteReport.findOne({ where: { siteId, date } });
}

export async function upsertCrusherSite(
  siteId: number,
  date: string,
  body: Record<string, unknown>,
  userId: number
) {
  const existing = await CrusherSiteReport.findOne({ where: { siteId, date } });
  const payload = {
    siteId,
    date,
    casingBunkerOpening: body.casingBunkerOpening != null ? num(body.casingBunkerOpening) : null,
    casingBunkerReceived: body.casingBunkerReceived != null ? num(body.casingBunkerReceived) : null,
    casingBunkerTotal: body.casingBunkerTotal != null ? num(body.casingBunkerTotal) : null,
    casingBunkerUsed: body.casingBunkerUsed != null ? num(body.casingBunkerUsed) : null,
    casingBunkerBalance: body.casingBunkerBalance != null ? num(body.casingBunkerBalance) : null,
    casingPlatOpening: body.casingPlatOpening != null ? num(body.casingPlatOpening) : null,
    casingPlatReceived: body.casingPlatReceived != null ? num(body.casingPlatReceived) : null,
    casingPlatTotal: body.casingPlatTotal != null ? num(body.casingPlatTotal) : null,
    casingPlatUsed: body.casingPlatUsed != null ? num(body.casingPlatUsed) : null,
    casingPlatBalance: body.casingPlatBalance != null ? num(body.casingPlatBalance) : null,
    dieselInfo: body.dieselInfo ?? null,
    stockInfo: body.stockInfo ?? null,
    partsOilStock: body.partsOilStock ?? null,
    tyreInfo: body.tyreInfo ?? null,
    workSummary: (body.workSummary as string) ?? null,
    otherWorkNotes: (body.otherWorkNotes as string) ?? null,
    createdBy: userId,
  };
  const row = existing ? await existing.update(payload) : await CrusherSiteReport.create(payload);
  await afterSavePdf(siteId, date);
  return row;
}

export async function getDieselTanker(siteId: number, date: string) {
  return DieselTankerReport.findOne({ where: { siteId, date } });
}

export async function upsertDieselTanker(
  siteId: number,
  date: string,
  body: { receivedQty?: number | null; vehicleDistributions?: unknown },
  userId: number
) {
  const opening = await getDieselTankerOpeningStock(siteId, date);
  const received = body.receivedQty != null ? num(body.receivedQty) : 0;
  const dist = (body.vehicleDistributions as { qty?: number }[]) ?? [];
  const sumQty = dist.reduce((s, v) => s + num(v.qty), 0);
  const closing = opening + received - sumQty;
  const existing = await DieselTankerReport.findOne({ where: { siteId, date } });
  const payload = {
    siteId,
    date,
    openingStock: opening,
    receivedQty: received,
    vehicleDistributions: body.vehicleDistributions ?? [],
    closingStock: closing,
    createdBy: userId,
  };
  const row = existing ? await existing.update(payload) : await DieselTankerReport.create(payload);
  await afterSavePdf(siteId, date);
  return row;
}

export async function listMaintenance(date: string, vehicleId?: number) {
  const where: Record<string, unknown> = { date };
  if (vehicleId != null) where.vehicleId = vehicleId;
  return MaintenanceReport.findAll({ where, order: [['vehicleId', 'ASC'], ['oilType', 'ASC']] });
}

const OIL_TYPES = [
  'engine_oil',
  'kaun_oil',
  'gear_oil',
  'hydraulic_68',
  'hydraulic_32',
  'grease',
  'coolant',
  'battery_water',
  'steering_oil',
  'urea_water',
  'lube_oil',
] as const;

export async function upsertMaintenance(
  date: string,
  vehicleId: number,
  oilType: string,
  body: { receivedQty?: number | null; usedQty?: number | null },
  userId: number
) {
  if (!OIL_TYPES.includes(oilType as (typeof OIL_TYPES)[number])) {
    throw new Error('INVALID_OIL_TYPE');
  }
  const opening = await getMaintenanceOpeningStock(vehicleId, oilType, date);
  const received = body.receivedQty != null ? num(body.receivedQty) : 0;
  const used = body.usedQty != null ? num(body.usedQty) : 0;
  const total = opening + received;
  const balance = total - used;
  const existing = await MaintenanceReport.findOne({ where: { date, vehicleId, oilType } });
  const payload = {
    date,
    vehicleId,
    oilType,
    openingStock: opening,
    receivedQty: received,
    total,
    usedQty: used,
    balance,
    createdBy: userId,
  };
  const row = existing ? await existing.update(payload) : await MaintenanceReport.create(payload);
  const machine = await MachineTruckMaster.findByPk(vehicleId);
  if (machine) {
    await afterSavePdf(machine.siteId, date);
  }
  return row;
}
