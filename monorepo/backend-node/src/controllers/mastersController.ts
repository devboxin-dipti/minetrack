import { Request, Response } from 'express';
import { config } from '../config';
import * as masters from '../services/mastersService';
import { canAccessSite } from '../services/siteAccessService';
import { StatusCodes } from '../constants/api';

function requireSite(req: Request, siteId: number | undefined): boolean {
  const u = req.authUser!;
  return canAccessSite(u.siteIds, siteId, u.role);
}

export async function listStaff(req: Request, res: Response): Promise<void> {
  const siteId = parseInt(String(req.query.site_id ?? ''), 10);
  if (!siteId || !requireSite(req, siteId)) {
    res.status(StatusCodes.FORBIDDEN).json({ error: 'site_id required or forbidden' });
    return;
  }
  res.json(await masters.staff.list(siteId));
}

export async function getStaff(req: Request, res: Response): Promise<void> {
  const row = await masters.staff.get(parseInt(req.params.id, 10));
  if (!row) {
    res.status(StatusCodes.NOT_FOUND).json({ error: 'Not found' });
    return;
  }
  if (!requireSite(req, row.siteId)) {
    res.status(StatusCodes.FORBIDDEN).json({ error: 'Forbidden' });
    return;
  }
  res.json(row);
}

export async function createStaff(req: Request, res: Response): Promise<void> {
  const siteId = Number(req.body?.site_id);
  if (!siteId || !requireSite(req, siteId)) {
    res.status(StatusCodes.FORBIDDEN).json({ error: 'Invalid site' });
    return;
  }
  const files = req.files as Record<string, Express.Multer.File[]> | undefined;
  const licenseScanUrl = files?.license_scan?.[0]
    ? `${config.uploadPublicPath}/${files.license_scan[0].filename}`
    : req.body.license_scan_url;
  const aadharScanUrl = files?.aadhar_scan?.[0]
    ? `${config.uploadPublicPath}/${files.aadhar_scan[0].filename}`
    : req.body.aadhar_scan_url;
  const row = await masters.staff.create({
    siteId,
    name: req.body.name,
    fatherName: req.body.father_name,
    aadharNumber: req.body.aadhar_number,
    address: req.body.address,
    licenseNumber: req.body.license_number,
    licenseValidity: req.body.license_validity,
    licenseScanUrl: licenseScanUrl ?? null,
    aadharScanUrl: aadharScanUrl ?? null,
    role: req.body.role ?? 'driver',
  });
  res.status(StatusCodes.CREATED).json(row);
}

export async function updateStaff(req: Request, res: Response): Promise<void> {
  const id = parseInt(req.params.id, 10);
  const existing = await masters.staff.get(id);
  if (!existing || !requireSite(req, existing.siteId)) {
    res.status(StatusCodes.NOT_FOUND).json({ error: 'Not found' });
    return;
  }
  const files = req.files as Record<string, Express.Multer.File[]> | undefined;
  const patch: Record<string, unknown> = { ...req.body };
  if (files?.license_scan?.[0]) {
    patch.licenseScanUrl = `${config.uploadPublicPath}/${files.license_scan[0].filename}`;
  }
  if (files?.aadhar_scan?.[0]) {
    patch.aadharScanUrl = `${config.uploadPublicPath}/${files.aadhar_scan[0].filename}`;
  }
  await masters.staff.update(id, patch);
  res.json(await masters.staff.get(id));
}

export async function deleteStaff(req: Request, res: Response): Promise<void> {
  const id = parseInt(req.params.id, 10);
  const existing = await masters.staff.get(id);
  if (!existing || !requireSite(req, existing.siteId)) {
    res.status(StatusCodes.NOT_FOUND).json({ error: 'Not found' });
    return;
  }
  await masters.staff.remove(id);
  res.status(StatusCodes.NO_CONTENT).send();
}

export async function listMachines(req: Request, res: Response): Promise<void> {
  const siteId = parseInt(String(req.query.site_id ?? ''), 10);
  if (!siteId || !requireSite(req, siteId)) {
    res.status(StatusCodes.FORBIDDEN).json({ error: 'site_id required' });
    return;
  }
  res.json(await masters.machines.list(siteId));
}

export async function getMachine(req: Request, res: Response): Promise<void> {
  const row = await masters.machines.get(parseInt(req.params.id, 10));
  if (!row) {
    res.status(StatusCodes.NOT_FOUND).json({ error: 'Not found' });
    return;
  }
  if (!requireSite(req, row.siteId)) {
    res.status(StatusCodes.FORBIDDEN).json({ error: 'Forbidden' });
    return;
  }
  res.json(row);
}

function scanUrlsFromFiles(req: Request, prefix: string): Record<string, string | null> {
  const files = req.files as Record<string, Express.Multer.File[]> | undefined;
  const out: Record<string, string | null> = {};
  const map: [string, string][] = [
    ['insurance_scan', 'insuranceScanUrl'],
    ['tax_scan', 'taxScanUrl'],
    ['pollution_scan', 'pollutionScanUrl'],
    ['fitness_scan', 'fitnessScanUrl'],
    ['permit_scan', 'permitScanUrl'],
  ];
  for (const [field, key] of map) {
    const f = files?.[field]?.[0];
    out[key] = f ? `${config.uploadPublicPath}/${f.filename}` : null;
  }
  return out;
}

export async function createMachine(req: Request, res: Response): Promise<void> {
  const siteId = Number(req.body?.site_id);
  if (!siteId || !requireSite(req, siteId)) {
    res.status(StatusCodes.FORBIDDEN).json({ error: 'Invalid site' });
    return;
  }
  const scans = scanUrlsFromFiles(req, '');
  const row = await masters.machines.create({
    siteId,
    name: req.body.name,
    openingReading: req.body.opening_reading,
    openingDiesel: req.body.opening_diesel,
    insuranceDetails: req.body.insurance_details,
    taxDetails: req.body.tax_details,
    pollutionDetails: req.body.pollution_details,
    fitnessDetails: req.body.fitness_details,
    permitDetails: req.body.permit_details,
    ...(scans.insuranceScanUrl ? { insuranceScanUrl: scans.insuranceScanUrl } : {}),
    ...(scans.taxScanUrl ? { taxScanUrl: scans.taxScanUrl } : {}),
    ...(scans.pollutionScanUrl ? { pollutionScanUrl: scans.pollutionScanUrl } : {}),
    ...(scans.fitnessScanUrl ? { fitnessScanUrl: scans.fitnessScanUrl } : {}),
    ...(scans.permitScanUrl ? { permitScanUrl: scans.permitScanUrl } : {}),
  });
  res.status(StatusCodes.CREATED).json(row);
}

export async function updateMachine(req: Request, res: Response): Promise<void> {
  const id = parseInt(req.params.id, 10);
  const existing = await masters.machines.get(id);
  if (!existing || !requireSite(req, existing.siteId)) {
    res.status(StatusCodes.NOT_FOUND).json({ error: 'Not found' });
    return;
  }
  const scans = scanUrlsFromFiles(req, '');
  const patch: Record<string, unknown> = { ...req.body };
  Object.assign(patch, Object.fromEntries(Object.entries(scans).filter(([, v]) => v)));
  await masters.machines.update(id, patch);
  res.json(await masters.machines.get(id));
}

export async function deleteMachine(req: Request, res: Response): Promise<void> {
  const id = parseInt(req.params.id, 10);
  const existing = await masters.machines.get(id);
  if (!existing || !requireSite(req, existing.siteId)) {
    res.status(StatusCodes.NOT_FOUND).json({ error: 'Not found' });
    return;
  }
  await masters.machines.remove(id);
  res.status(StatusCodes.NO_CONTENT).send();
}

export async function listItems(_req: Request, res: Response): Promise<void> {
  res.json(await masters.items.list());
}

export async function getItem(req: Request, res: Response): Promise<void> {
  const row = await masters.items.get(parseInt(req.params.id, 10));
  if (!row) {
    res.status(StatusCodes.NOT_FOUND).json({ error: 'Not found' });
    return;
  }
  res.json(row);
}

export async function createItem(req: Request, res: Response): Promise<void> {
  const row = await masters.items.create(req.body);
  res.status(StatusCodes.CREATED).json(row);
}

export async function updateItem(req: Request, res: Response): Promise<void> {
  const id = parseInt(req.params.id, 10);
  const [n] = await masters.items.update(id, req.body);
  if (!n) {
    res.status(StatusCodes.NOT_FOUND).json({ error: 'Not found' });
    return;
  }
  res.json(await masters.items.get(id));
}

export async function deleteItem(req: Request, res: Response): Promise<void> {
  const n = await masters.items.remove(parseInt(req.params.id, 10));
  if (!n) {
    res.status(StatusCodes.NOT_FOUND).json({ error: 'Not found' });
    return;
  }
  res.status(StatusCodes.NO_CONTENT).send();
}

export async function listTyres(req: Request, res: Response): Promise<void> {
  const vehicleId = req.query.vehicle_id ? parseInt(String(req.query.vehicle_id), 10) : undefined;
  const rows = await masters.tyres.list(vehicleId);
  res.json(rows);
}

export async function getTyre(req: Request, res: Response): Promise<void> {
  const row = await masters.tyres.get(parseInt(req.params.id, 10));
  if (!row) {
    res.status(StatusCodes.NOT_FOUND).json({ error: 'Not found' });
    return;
  }
  res.json(row);
}

export async function createTyre(req: Request, res: Response): Promise<void> {
  const row = await masters.tyres.create({
    number: req.body.number,
    purchaseDate: req.body.purchase_date,
    vehicleId: req.body.vehicle_id,
    companyName: req.body.company_name,
    reading: req.body.reading,
    shopName: req.body.shop_name,
    status: req.body.status ?? 'running',
  });
  res.status(StatusCodes.CREATED).json(row);
}

export async function updateTyre(req: Request, res: Response): Promise<void> {
  const id = parseInt(req.params.id, 10);
  await masters.tyres.update(id, req.body);
  res.json(await masters.tyres.get(id));
}

export async function deleteTyre(req: Request, res: Response): Promise<void> {
  await masters.tyres.remove(parseInt(req.params.id, 10));
  res.status(StatusCodes.NO_CONTENT).send();
}

export async function listCasing(req: Request, res: Response): Promise<void> {
  res.json(await masters.casingPercent.list());
}

export async function getCasing(req: Request, res: Response): Promise<void> {
  const row = await masters.casingPercent.get(parseInt(req.params.id, 10));
  if (!row) {
    res.status(StatusCodes.NOT_FOUND).json({ error: 'Not found' });
    return;
  }
  res.json(row);
}

export async function createCasing(req: Request, res: Response): Promise<void> {
  const row = await masters.casingPercent.create(req.body);
  res.status(StatusCodes.CREATED).json(row);
}

export async function updateCasing(req: Request, res: Response): Promise<void> {
  const id = parseInt(req.params.id, 10);
  await masters.casingPercent.update(id, req.body);
  res.json(await masters.casingPercent.get(id));
}

export async function deleteCasing(req: Request, res: Response): Promise<void> {
  await masters.casingPercent.remove(parseInt(req.params.id, 10));
  res.status(StatusCodes.NO_CONTENT).send();
}

export async function listWork(req: Request, res: Response): Promise<void> {
  const siteId = req.query.site_id != null ? parseInt(String(req.query.site_id), 10) : undefined;
  res.json(await masters.work.list(siteId ?? null));
}

export async function getWork(req: Request, res: Response): Promise<void> {
  const row = await masters.work.get(parseInt(req.params.id, 10));
  if (!row) {
    res.status(StatusCodes.NOT_FOUND).json({ error: 'Not found' });
    return;
  }
  res.json(row);
}

export async function createWork(req: Request, res: Response): Promise<void> {
  const row = await masters.work.create(req.body);
  res.status(StatusCodes.CREATED).json(row);
}

export async function updateWork(req: Request, res: Response): Promise<void> {
  const id = parseInt(req.params.id, 10);
  await masters.work.update(id, req.body);
  res.json(await masters.work.get(id));
}

export async function deleteWork(req: Request, res: Response): Promise<void> {
  await masters.work.remove(parseInt(req.params.id, 10));
  res.status(StatusCodes.NO_CONTENT).send();
}
