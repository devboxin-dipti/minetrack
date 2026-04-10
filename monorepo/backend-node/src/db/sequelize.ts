/**
 * Sequelize MySQL connection (utf8mb4).
 */

import mysql2 from 'mysql2';
import { Sequelize } from 'sequelize';
import { config } from '../config';

export const sequelize = new Sequelize(config.databaseUrl, {
  dialect: 'mysql',
  dialectModule: mysql2,
  logging: config.debug ? (msg) => console.log(msg) : false,
  define: {
    underscored: true,
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  },
  dialectOptions: {
    charset: 'utf8mb4',
    collate: 'utf8mb4_unicode_ci',
  },
});
