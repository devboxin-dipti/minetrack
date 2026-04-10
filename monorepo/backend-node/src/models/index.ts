/**
 * Sequelize models — Minetrack schema.
 */

import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../db/sequelize';

export { sequelize };

export type UserRole = 'super_admin' | 'admin' | 'manager' | 'user';

export interface UserAttrs {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  siteId: number | null;
  createdAt?: Date;
  updatedAt?: Date;
}

type UserCreation = Optional<UserAttrs, 'id' | 'siteId'>;

export class User extends Model<UserAttrs, UserCreation> implements UserAttrs {
  declare id: number;
  declare name: string;
  declare email: string;
  declare passwordHash: string;
  declare role: UserRole;
  declare siteId: number | null;
}

export class Site extends Model {
  declare id: number;
  declare name: string;
  declare type: 'mines' | 'crusher' | 'kechar';
  declare address: string | null;
}

export class UserSiteAccess extends Model {
  declare userId: number;
  declare siteId: number;
}

export class StaffMaster extends Model {
  declare id: number;
  declare siteId: number;
  declare name: string;
}

export class MachineTruckMaster extends Model {
  declare id: number;
  declare siteId: number;
  declare name: string;
  declare openingReading: string | null;
  declare openingDiesel: string | null;
}

export class ItemMaster extends Model {
  declare id: number;
  declare name: string;
  declare openingStock: number | string;
}

export class TyreMaster extends Model {
  declare id: number;
  declare vehicleId: number;
  declare number: string;
  declare status: 'running' | 'rejected';
}

export class CasingPercentMaster extends Model {
  declare id: number;
  declare itemName: string;
  declare percentValue: string;
}

export class WorkMaster extends Model {
  declare id: number;
  declare siteId: number | null;
  declare name: string;
  declare sortOrder: number;
  declare active: boolean;
}

User.init(
  {
    id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(255), allowNull: false },
    email: { type: DataTypes.STRING(255), allowNull: false, unique: true },
    passwordHash: { type: DataTypes.STRING(255), allowNull: false },
    role: {
      type: DataTypes.ENUM('super_admin', 'admin', 'manager', 'user'),
      allowNull: false,
    },
    siteId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true },
  },
  { sequelize, tableName: 'users', modelName: 'User' }
);

Site.init(
  {
    id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(255), allowNull: false },
    type: { type: DataTypes.ENUM('mines', 'crusher', 'kechar'), allowNull: false },
    address: { type: DataTypes.TEXT, allowNull: true },
  },
  { sequelize, tableName: 'sites', modelName: 'Site' }
);

UserSiteAccess.init(
  {
    userId: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true },
    siteId: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true },
  },
  { sequelize, tableName: 'user_site_access', modelName: 'UserSiteAccess', timestamps: false }
);

StaffMaster.init(
  {
    id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
    siteId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    name: { type: DataTypes.STRING(255), allowNull: false },
    fatherName: { type: DataTypes.STRING(255), allowNull: true },
    aadharNumber: { type: DataTypes.STRING(32), allowNull: true },
    address: { type: DataTypes.TEXT, allowNull: true },
    licenseNumber: { type: DataTypes.STRING(128), allowNull: true },
    licenseValidity: { type: DataTypes.DATEONLY, allowNull: true },
    licenseScanUrl: { type: DataTypes.STRING(512), allowNull: true },
    aadharScanUrl: { type: DataTypes.STRING(512), allowNull: true },
    role: { type: DataTypes.STRING(64), allowNull: false, defaultValue: 'driver' },
  },
  { sequelize, tableName: 'staff_master', modelName: 'StaffMaster' }
);

MachineTruckMaster.init(
  {
    id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
    siteId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    name: { type: DataTypes.STRING(255), allowNull: false },
    openingReading: { type: DataTypes.DECIMAL(14, 2), allowNull: true },
    openingDiesel: { type: DataTypes.DECIMAL(14, 2), allowNull: true },
    insuranceDetails: { type: DataTypes.TEXT, allowNull: true },
    insuranceScanUrl: { type: DataTypes.STRING(512), allowNull: true },
    taxDetails: { type: DataTypes.TEXT, allowNull: true },
    taxScanUrl: { type: DataTypes.STRING(512), allowNull: true },
    pollutionDetails: { type: DataTypes.TEXT, allowNull: true },
    pollutionScanUrl: { type: DataTypes.STRING(512), allowNull: true },
    fitnessDetails: { type: DataTypes.TEXT, allowNull: true },
    fitnessScanUrl: { type: DataTypes.STRING(512), allowNull: true },
    permitDetails: { type: DataTypes.TEXT, allowNull: true },
    permitScanUrl: { type: DataTypes.STRING(512), allowNull: true },
  },
  { sequelize, tableName: 'machine_truck_master', modelName: 'MachineTruckMaster' }
);

ItemMaster.init(
  {
    id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING(64), allowNull: false, unique: true },
    openingStock: { type: DataTypes.DECIMAL(14, 3), allowNull: false, defaultValue: 0 },
  },
  { sequelize, tableName: 'item_master', modelName: 'ItemMaster' }
);

TyreMaster.init(
  {
    id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
    number: { type: DataTypes.STRING(64), allowNull: false },
    purchaseDate: { type: DataTypes.DATEONLY, allowNull: true },
    vehicleId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    companyName: { type: DataTypes.STRING(255), allowNull: true },
    reading: { type: DataTypes.DECIMAL(14, 2), allowNull: true },
    shopName: { type: DataTypes.STRING(255), allowNull: true },
    status: { type: DataTypes.ENUM('running', 'rejected'), allowNull: false, defaultValue: 'running' },
  },
  { sequelize, tableName: 'tyre_master', modelName: 'TyreMaster' }
);

CasingPercentMaster.init(
  {
    id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
    itemName: { type: DataTypes.STRING(32), allowNull: false, unique: true },
    percentValue: { type: DataTypes.DECIMAL(7, 4), allowNull: false },
  },
  { sequelize, tableName: 'casing_percent_master', modelName: 'CasingPercentMaster' }
);

WorkMaster.init(
  {
    id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
    siteId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true },
    name: { type: DataTypes.STRING(255), allowNull: false },
    sortOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  { sequelize, tableName: 'work_master', modelName: 'WorkMaster' }
);

export class StaffAttendance extends Model {
  declare id: number;
  declare date: string;
  declare siteId: number;
  declare staffId: number;
  declare shift: 'day' | 'night';
  declare status: 'P' | 'A' | 'H' | 'N';
  declare createdBy: number;
}

StaffAttendance.init(
  {
    id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
    date: { type: DataTypes.DATEONLY, allowNull: false },
    siteId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    staffId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    shift: { type: DataTypes.ENUM('day', 'night'), allowNull: false },
    status: { type: DataTypes.ENUM('P', 'A', 'H', 'N'), allowNull: false },
    createdBy: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
  },
  { sequelize, tableName: 'staff_attendance', modelName: 'StaffAttendance' }
);

export class VehicleWorkReport extends Model {
  declare id: number;
  declare closingReading: number | null;
}

VehicleWorkReport.init(
  {
    id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
    date: { type: DataTypes.DATEONLY, allowNull: false },
    siteId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    shift: { type: DataTypes.ENUM('day', 'night'), allowNull: false },
    vehicleId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    driverId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true },
    openingReading: { type: DataTypes.DECIMAL(14, 2), allowNull: false },
    closingReading: { type: DataTypes.DECIMAL(14, 2), allowNull: true },
    totalRunning: { type: DataTypes.DECIMAL(14, 2), allowNull: true },
    dieselQty: { type: DataTypes.DECIMAL(14, 3), allowNull: true },
    dieselAtReading: { type: DataTypes.DECIMAL(14, 2), allowNull: true },
    dieselAvg: { type: DataTypes.DECIMAL(14, 6), allowNull: true },
    workMasterId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true },
    workTop: { type: DataTypes.STRING(255), allowNull: true },
    remark: { type: DataTypes.TEXT, allowNull: true },
    maintenanceNotes: { type: DataTypes.TEXT, allowNull: true },
    createdBy: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
  },
  { sequelize, tableName: 'vehicle_work_report', modelName: 'VehicleWorkReport' }
);

export class MachineWorkReport extends Model {
  declare closingReading: number | null;
}

MachineWorkReport.init(
  {
    id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
    date: { type: DataTypes.DATEONLY, allowNull: false },
    siteId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    shift: { type: DataTypes.ENUM('day', 'night'), allowNull: false },
    machineId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    driverId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true },
    openingReading: { type: DataTypes.DECIMAL(14, 2), allowNull: false },
    closingReading: { type: DataTypes.DECIMAL(14, 2), allowNull: true },
    totalRunning: { type: DataTypes.DECIMAL(14, 2), allowNull: true },
    dieselQty: { type: DataTypes.DECIMAL(14, 3), allowNull: true },
    dieselAtReading: { type: DataTypes.DECIMAL(14, 2), allowNull: true },
    dieselAvg: { type: DataTypes.DECIMAL(14, 6), allowNull: true },
    workDetails: { type: DataTypes.JSON, allowNull: true },
    khadamWork: { type: DataTypes.JSON, allowNull: true },
    kecharWork: { type: DataTypes.JSON, allowNull: true },
    compressorWork: { type: DataTypes.JSON, allowNull: true },
    maintenanceNotes: { type: DataTypes.TEXT, allowNull: true },
    createdBy: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
  },
  { sequelize, tableName: 'machine_work_report', modelName: 'MachineWorkReport' }
);

export class MinesDailyReport extends Model {}

MinesDailyReport.init(
  {
    id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
    date: { type: DataTypes.DATEONLY, allowNull: false },
    siteId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    maleLabour: { type: DataTypes.INTEGER, allowNull: true },
    femaleLabour: { type: DataTypes.INTEGER, allowNull: true },
    totalBlastSmallHoles: { type: DataTypes.INTEGER, allowNull: true },
    totalBlastBigHoles: { type: DataTypes.INTEGER, allowNull: true },
    gunpowderStock: { type: DataTypes.JSON, allowNull: true },
    dieselInfo: { type: DataTypes.JSON, allowNull: true },
    boulderStockMines: { type: DataTypes.DECIMAL(14, 3), allowNull: true },
    boulderStockPlat: { type: DataTypes.DECIMAL(14, 3), allowNull: true },
    otherWorkNotes: { type: DataTypes.TEXT, allowNull: true },
    createdBy: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
  },
  { sequelize, tableName: 'mines_daily_report', modelName: 'MinesDailyReport' }
);

export class CrusherSiteReport extends Model {
  declare stockInfo: unknown;
}

CrusherSiteReport.init(
  {
    id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
    date: { type: DataTypes.DATEONLY, allowNull: false },
    siteId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    casingBunkerOpening: { type: DataTypes.DECIMAL(14, 3), allowNull: true },
    casingBunkerReceived: { type: DataTypes.DECIMAL(14, 3), allowNull: true },
    casingBunkerTotal: { type: DataTypes.DECIMAL(14, 3), allowNull: true },
    casingBunkerUsed: { type: DataTypes.DECIMAL(14, 3), allowNull: true },
    casingBunkerBalance: { type: DataTypes.DECIMAL(14, 3), allowNull: true },
    casingPlatOpening: { type: DataTypes.DECIMAL(14, 3), allowNull: true },
    casingPlatReceived: { type: DataTypes.DECIMAL(14, 3), allowNull: true },
    casingPlatTotal: { type: DataTypes.DECIMAL(14, 3), allowNull: true },
    casingPlatUsed: { type: DataTypes.DECIMAL(14, 3), allowNull: true },
    casingPlatBalance: { type: DataTypes.DECIMAL(14, 3), allowNull: true },
    dieselInfo: { type: DataTypes.JSON, allowNull: true },
    stockInfo: { type: DataTypes.JSON, allowNull: true },
    partsOilStock: { type: DataTypes.JSON, allowNull: true },
    tyreInfo: { type: DataTypes.JSON, allowNull: true },
    workSummary: { type: DataTypes.TEXT, allowNull: true },
    otherWorkNotes: { type: DataTypes.TEXT, allowNull: true },
    createdBy: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
  },
  { sequelize, tableName: 'crusher_site_report', modelName: 'CrusherSiteReport' }
);

export class DieselTankerReport extends Model {
  declare closingStock: number | null;
}

DieselTankerReport.init(
  {
    id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
    siteId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    date: { type: DataTypes.DATEONLY, allowNull: false },
    openingStock: { type: DataTypes.DECIMAL(14, 3), allowNull: true },
    receivedQty: { type: DataTypes.DECIMAL(14, 3), allowNull: true },
    vehicleDistributions: { type: DataTypes.JSON, allowNull: true },
    closingStock: { type: DataTypes.DECIMAL(14, 3), allowNull: true },
    createdBy: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
  },
  { sequelize, tableName: 'diesel_tanker_report', modelName: 'DieselTankerReport' }
);

export class MaintenanceReport extends Model {
  declare balance: number | null;
}

MaintenanceReport.init(
  {
    id: { type: DataTypes.BIGINT.UNSIGNED, autoIncrement: true, primaryKey: true },
    date: { type: DataTypes.DATEONLY, allowNull: false },
    oilType: {
      type: DataTypes.ENUM(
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
        'lube_oil'
      ),
      allowNull: false,
    },
    vehicleId: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    openingStock: { type: DataTypes.DECIMAL(14, 3), allowNull: true },
    receivedQty: { type: DataTypes.DECIMAL(14, 3), allowNull: true },
    total: { type: DataTypes.DECIMAL(14, 3), allowNull: true },
    usedQty: { type: DataTypes.DECIMAL(14, 3), allowNull: true },
    balance: { type: DataTypes.DECIMAL(14, 3), allowNull: true },
    createdBy: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
  },
  { sequelize, tableName: 'maintenance_report', modelName: 'MaintenanceReport' }
);

// Associations
User.belongsTo(Site, { foreignKey: 'siteId', as: 'primarySite' });
Site.hasMany(User, { foreignKey: 'siteId' });

User.belongsToMany(Site, { through: UserSiteAccess, foreignKey: 'userId', otherKey: 'siteId', as: 'sites' });
Site.belongsToMany(User, { through: UserSiteAccess, foreignKey: 'siteId', otherKey: 'userId', as: 'usersWithAccess' });

StaffMaster.belongsTo(Site, { foreignKey: 'siteId' });
MachineTruckMaster.belongsTo(Site, { foreignKey: 'siteId' });
TyreMaster.belongsTo(MachineTruckMaster, { foreignKey: 'vehicleId', as: 'vehicle' });
WorkMaster.belongsTo(Site, { foreignKey: 'siteId' });

export const models = {
  sequelize,
  User,
  Site,
  UserSiteAccess,
  StaffMaster,
  MachineTruckMaster,
  ItemMaster,
  TyreMaster,
  CasingPercentMaster,
  WorkMaster,
  StaffAttendance,
  VehicleWorkReport,
  MachineWorkReport,
  MinesDailyReport,
  CrusherSiteReport,
  DieselTankerReport,
  MaintenanceReport,
};
