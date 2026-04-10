process.env.DATABASE_URL = process.env.DATABASE_URL ?? 'mysql://test:test@127.0.0.1:3306/test';
process.env.SECRET_KEY = process.env.SECRET_KEY ?? 'jest-secret-key-for-testing-only';
