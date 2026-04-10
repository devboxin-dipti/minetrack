import { Request, Response } from 'express';
import { Site } from '../models';
import * as mastersService from '../services/mastersService';
import { canAccessSite } from '../services/siteAccessService';
import { StatusCodes } from '../constants/api';

export async function listSites(req: Request, res: Response): Promise<void> {
  const u = req.authUser!;
  const all = await mastersService.sites.list();
  const filtered =
    u.role === 'super_admin' ? all : all.filter((s) => u.siteIds.includes(s.id));
  res.json(filtered);
}

export async function getSite(req: Request, res: Response): Promise<void> {
  const id = parseInt(req.params.id, 10);
  const u = req.authUser!;
  if (!canAccessSite(u.siteIds, id, u.role)) {
    res.status(StatusCodes.FORBIDDEN).json({ error: 'Forbidden' });
    return;
  }
  const site = await mastersService.sites.get(id);
  if (!site) {
    res.status(StatusCodes.NOT_FOUND).json({ error: 'Not found' });
    return;
  }
  res.json(site);
}

export async function createSite(req: Request, res: Response): Promise<void> {
  try {
    const row = await mastersService.sites.create(req.body);
    res.status(StatusCodes.CREATED).json(row);
  } catch {
    res.status(StatusCodes.BAD_REQUEST).json({ error: 'Invalid payload' });
  }
}

export async function updateSite(req: Request, res: Response): Promise<void> {
  const id = parseInt(req.params.id, 10);
  const [n] = await mastersService.sites.update(id, req.body);
  if (!n) {
    res.status(StatusCodes.NOT_FOUND).json({ error: 'Not found' });
    return;
  }
  const site = await Site.findByPk(id);
  res.json(site);
}

export async function deleteSite(req: Request, res: Response): Promise<void> {
  const id = parseInt(req.params.id, 10);
  const n = await mastersService.sites.remove(id);
  if (!n) {
    res.status(StatusCodes.NOT_FOUND).json({ error: 'Not found' });
    return;
  }
  res.status(StatusCodes.NO_CONTENT).send();
}
