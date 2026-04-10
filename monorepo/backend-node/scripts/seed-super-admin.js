const dotenv = require('dotenv');
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');

dotenv.config();

async function run() {
  const databaseUrl =
    process.env.DATABASE_URL || 'mysql://root:@localhost:3306/minetrack';

  const email = (process.env.SUPER_ADMIN_EMAIL || 'admin@minetrack.com')
    .trim()
    .toLowerCase();
  const password = process.env.SUPER_ADMIN_PASSWORD || 'admin123';
  const name = process.env.SUPER_ADMIN_NAME || 'Super Admin';

  if (password.length < 6) {
    throw new Error('SUPER_ADMIN_PASSWORD must be at least 6 characters');
  }

  const conn = await mysql.createConnection(databaseUrl);
  try {
    const passwordHash = await bcrypt.hash(password, 12);

    await conn.execute(
      `INSERT INTO users (name, email, password_hash, role, site_id, created_at, updated_at)
       VALUES (?, ?, ?, 'super_admin', NULL, NOW(3), NOW(3))
       ON DUPLICATE KEY UPDATE
         name = VALUES(name),
         password_hash = VALUES(password_hash),
         role = 'super_admin',
         updated_at = NOW(3)`,
      [name, email, passwordHash]
    );

    const [rows] = await conn.execute(
      'SELECT id, name, email, role FROM users WHERE email = ? LIMIT 1',
      [email]
    );
    const user = rows && rows[0] ? rows[0] : null;

    console.log('Super admin seeded successfully.');
    if (user) {
      console.log(
        `User: ${user.name} <${user.email}> [${user.role}] (id=${user.id})`
      );
    }
    console.log('Use these credentials to login:');
    console.log(`Email: ${email}`);
    console.log(`Password: ${password}`);
  } finally {
    await conn.end();
  }
}

run().catch((err) => {
  console.error('Failed to seed super admin:', err.message);
  process.exit(1);
});
