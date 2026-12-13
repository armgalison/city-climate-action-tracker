import { z } from 'zod';
import dataSource from './data-source.js';
import { seed } from './seed.js';

// Importing the data source has loaded the .env file.
const admin = z
  .object({ ADMIN_EMAIL: z.email(), ADMIN_PASSWORD: z.string().min(8) })
  .parse(process.env);

await dataSource.initialize();
try {
  await seed(dataSource, {
    email: admin.ADMIN_EMAIL,
    password: admin.ADMIN_PASSWORD,
  });
  console.log(`Seeded the cities and the admin ${admin.ADMIN_EMAIL}`);
} finally {
  await dataSource.destroy();
}
