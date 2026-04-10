import { Request, Response } from 'express';
import { MachineTruckMaster } from '../models';
import {
  getItemOpeningStock,
  getMachineOpeningReading,
  getVehicleOpeningReading,
  getMaintenanceOpeningStock,
} from '../services/openingService';
import * as reports from '../services/dailyReportsService';
import { canAccessSite } from '../services/siteAccessService';
import { StatusCodes } from '../constants/api';

function siteIdFromQuery(req: Request): number | undefined {
  const v = req.query.site_id ?? req.body?.site_id;
  if (v == null || v === '') return undefined;
  return parseInt(String(v), 10);
}

function assertSite(req: Request, siteId: number | undefined): boolean {
  const u = req.authUser!;
  return canAccessSite(u.siteIds, siteId, u.role);
}

export async function getOpeningReading(req: Request, res: Response): Promise<void> {
  const vehicleId = parseInt(String(req.query.vehicle_id ?? ''), 10);
  const date = String(req.query.date ?? '');
  if (!vehicleId || !date) {
    res.status(StatusCodes.BAD_REQUEST).json({ error: 'vehicle_id and date required' });
    return;
  }
  const machine = await MachineTruckMaster.findByPk(vehicleId);
  if (!machine || !assertSite(req, machine.siteId)) {
    res.status(StatusCodes.FORBIDDEN).json({ error: 'Forbidden' });
    return;
  }
  const kind = String(req.query.kind ?? 'vehicle');
  const opening =
    kind === 'machine'
      ? await getMachineOpeningReading(vehicleId, date)
      : await getVehicleOpeningReading(vehicleId, date);
  res.json({ vehicle_id: vehicleId, date, opening_reading: opening, kind });
}

export async function getOpeningStock(req: Request, res: Response): Promise<void> {
  const itemId = req.query.item_id != null ? parseInt(String(req.query.item_id), 10) : undefined;
  const siteId = req.query.site_id != null ? parseInt(String(req.query.site_id), 10) : undefined;
  const date = String(req.query.date ?? '');
  const vehicleId = req.query.vehicle_id != null ? parseInt(String(req.query.vehicle_id), 10) : undefined;
  const oilType = req.query.oil_type != null ? String(req.query.oil_type) : undefined;

  if (!date) {
    res.status(StatusCodes.BAD_REQUEST).json({ error: 'date required' });
    return;
  }

  if (itemId != null && siteId != null) {
    if (!assertSite(req, siteId)) {
      res.status(StatusCodes.FORBIDDEN).json({ error: 'Forbidden' });
      return;
    }
    try {
      const r = await getItemOpeningStock(itemId, siteId, date);
      res.json({ item_id: itemId, site_id: siteId, date, opening_stock: r.opening, item_name: r.itemName });
    } catch {
      res.status(StatusCodes.NOT_FOUND).json({ error: 'Item not found' });
    }
    return;
  }

  if (vehicleId != null && oilType) {
    const machine = await MachineTruckMaster.findByPk(vehicleId);
    if (!machine || !assertSite(req, machine.siteId)) {
      res.status(StatusCodes.FORBIDDEN).json({ error: 'Forbidden' });
      return;
    }
    const opening = await getMaintenanceOpeningStock(vehicleId, oilType, date);
    res.json({ vehicle_id: vehicleId, oil_type: oilType, date, opening_stock: opening });
    return;
  }

  res.status(StatusCodes.BAD_REQUEST).json({
    error: 'Provide (item_id + site_id) or (vehicle_id + oil_type) with date',
  });
}

export async function getAttendance(req: Request, res: Response): Promise<void> {
  const siteId = siteIdFromQuery(req);
  const date = String(req.query.date ?? '');
  if (!siteId || !date || !assertSite(req, siteId)) {
    res.status(StatusCodes.BAD_REQUEST).json({ error: 'site_id, date required' });
    return;
  }
  res.json(await reports.listAttendance(siteId, date));
}

export async function postAttendance(req: Request, res: Response): Promise<void> {
  const siteId = Number(req.body?.site_id);
  const date = String(req.body?.date ?? '');
  const shift = (req.body?.shift ?? 'day') as 'day' | 'night';
  const rows = req.body?.rows as { staffId: number; status: 'P' | 'A' | 'H' | 'N' }[];
  if (!siteId || !date || !Array.isArray(rows) || !assertSite(req, siteId)) {
    res.status(StatusCodes.BAD_REQUEST).json({ error: 'Invalid body' });
    return;
  }
  const out = await reports.saveAttendance(siteId, date, shift, rows, req.authUser!.id);
  res.status(StatusCodes.CREATED).json(out);
}

export async function getVehicleWork(req: Request, res: Response): Promise<void> {
  const siteId = siteIdFromQuery(req);
  const date = String(req.query.date ?? '');
  if (!siteId || !date || !assertSite(req, siteId)) {
    res.status(StatusCodes.BAD_REQUEST).json({ error: 'site_id, date required' });
    return;
  }
  res.json(await reports.listVehicleWork(siteId, date));
}

export async function postVehicleWork(req: Request, res: Response): Promise<void> {
  const siteId = Number(req.body?.site_id);
  const date = String(req.body?.date ?? '');
  const shift = (req.body?.shift ?? 'day') as 'day' | 'night';
  const vehicleId = Number(req.body?.vehicle_id);
  if (!siteId || !date || !vehicleId || !assertSite(req, siteId)) {
    res.status(StatusCodes.BAD_REQUEST).json({ error: 'Invalid body' });
    return;
  }
  const row = await reports.upsertVehicleWork(siteId, date, shift, vehicleId, req.body, req.authUser!.id);
  res.status(StatusCodes.CREATED).json(row);
}

export async function getMachineWork(req: Request, res: Response): Promise<void> {
  const siteId = siteIdFromQuery(req);
  const date = String(req.query.date ?? '');
  if (!siteId || !date || !assertSite(req, siteId)) {
    res.status(StatusCodes.BAD_REQUEST).json({ error: 'site_id, date required' });
    return;
  }
  res.json(await reports.listMachineWork(siteId, date));
}

export async function postMachineWork(req: Request, res: Response): Promise<void> {
  const siteId = Number(req.body?.site_id);
  const date = String(req.body?.date ?? '');
  const shift = (req.body?.shift ?? 'day') as 'day' | 'night';
  const machineId = Number(req.body?.machine_id);
  if (!siteId || !date || !machineId || !assertSite(req, siteId)) {
    res.status(StatusCodes.BAD_REQUEST).json({ error: 'Invalid body' });
    return;
  }
  const row = await reports.upsertMachineWork(siteId, date, shift, machineId, req.body, req.authUser!.id);
  res.status(StatusCodes.CREATED).json(row);
}

export async function getMinesDaily(req: Request, res: Response): Promise<void> {
  const siteId = siteIdFromQuery(req);
  const date = String(req.query.date ?? '');
  if (!siteId || !date || !assertSite(req, siteId)) {
    res.status(StatusCodes.BAD_REQUEST).json({ error: 'site_id, date required' });
    return;
  }
  res.json(await reports.getMinesDaily(siteId, date));
}

export async function postMinesDaily(req: Request, res: Response): Promise<void> {
  const siteId = Number(req.body?.site_id);
  const date = String(req.body?.date ?? '');
  if (!siteId || !date || !assertSite(req, siteId)) {
    res.status(StatusCodes.BAD_REQUEST).json({ error: 'Invalid body' });
    return;
  }
  const row = await reports.upsertMinesDaily(siteId, date, req.body, req.authUser!.id);
  res.status(StatusCodes.CREATED).json(row);
}

export async function getCrusherSite(req: Request, res: Response): Promise<void> {
  const siteId = siteIdFromQuery(req);
  const date = String(req.query.date ?? '');
  if (!siteId || !date || !assertSite(req, siteId)) {
    res.status(StatusCodes.BAD_REQUEST).json({ error: 'site_id, date required' });
    return;
  }
  res.json(await reports.getCrusherSite(siteId, date));
}

export async function postCrusherSite(req: Request, res: Response): Promise<void> {
  const siteId = Number(req.body?.site_id);
  const date = String(req.body?.date ?? '');
  if (!siteId || !date || !assertSite(req, siteId)) {
    res.status(StatusCodes.BAD_REQUEST).json({ error: 'Invalid body' });
    return;
  }
  const row = await reports.upsertCrusherSite(siteId, date, req.body, req.authUser!.id);
  res.status(StatusCodes.CREATED).json(row);
}

export async function getDieselTanker(req: Request, res: Response): Promise<void> {
  const siteId = siteIdFromQuery(req);
  const date = String(req.query.date ?? '');
  if (!siteId || !date || !assertSite(req, siteId)) {
    res.status(StatusCodes.BAD_REQUEST).json({ error: 'site_id, date required' });
    return;
  }
  res.json(await reports.getDieselTanker(siteId, date));
}

export async function postDieselTanker(req: Request, res: Response): Promise<void> {
  const siteId = Number(req.body?.site_id);
  const date = String(req.body?.date ?? '');
  if (!siteId || !date || !assertSite(req, siteId)) {
    res.status(StatusCodes.BAD_REQUEST).json({ error: 'Invalid body' });
    return;
  }
  const row = await reports.upsertDieselTanker(siteId, date, req.body, req.authUser!.id);
  res.status(StatusCodes.CREATED).json(row);
}

export async function getMaintenance(req: Request, res: Response): Promise<void> {
  const date = String(req.query.date ?? '');
  const vehicleId = req.query.vehicle_id != null ? parseInt(String(req.query.vehicle_id), 10) : undefined;
  if (!date) {
    res.status(StatusCodes.BAD_REQUEST).json({ error: 'date required' });
    return;
  }
  if (vehicleId != null) {
    const m = await MachineTruckMaster.findByPk(vehicleId);
    if (!m || !assertSite(req, m.siteId)) {
      res.status(StatusCodes.FORBIDDEN).json({ error: 'Forbidden' });
      return;
    }
  }
  res.json(await reports.listMaintenance(date, vehicleId));
}

export async function postMaintenance(req: Request, res: Response): Promise<void> {
  const date = String(req.body?.date ?? '');
  const vehicleId = Number(req.body?.vehicle_id);
  const oilType = String(req.body?.oil_type ?? '');
  const m = await MachineTruckMaster.findByPk(vehicleId);
  if (!date || !vehicleId || !oilType || !m || !assertSite(req, m.siteId)) {
    res.status(StatusCodes.BAD_REQUEST).json({ error: 'Invalid body' });
    return;
  }
  try {
    const row = await reports.upsertMaintenance(date, vehicleId, oilType, req.body, req.authUser!.id);
    res.status(StatusCodes.CREATED).json(row);
  } catch (e) {
    if (e instanceof Error && e.message === 'INVALID_OIL_TYPE') {
      res.status(StatusCodes.BAD_REQUEST).json({ error: 'Invalid oil_type' });
      return;
    }
    throw e;
  }
}
