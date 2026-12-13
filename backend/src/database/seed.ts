import type { DataSource } from 'typeorm';
import { AdminUser } from '../modules/auth/entities/admin-user.entity.js';
import { hashPassword } from '../modules/auth/password.js';
import { City } from '../modules/cities/entities/city.entity.js';
import { ClimateAction } from '../modules/climate-actions/entities/climate-action.entity.js';
import { exampleville, greenville } from './seed-data.js';

type AdminCredentials = { email: string; password: string };

/** Safe to repeat: it updates the admin's password and leaves existing cities alone. */
export async function seed(dataSource: DataSource, admin: AdminCredentials) {
  const passwordHash = await hashPassword(admin.password);

  await dataSource.transaction(async (manager) => {
    await manager.upsert(
      AdminUser,
      { email: admin.email.toLowerCase(), passwordHash },
      ['email'],
    );
    for (const { actions, ...city } of [greenville, exampleville]) {
      if (await manager.existsBy(City, { slug: city.slug })) continue;
      const { id } = await manager.save(City, city);
      await manager.insert(
        ClimateAction,
        actions.map((action) => ({ ...action, cityId: id })),
      );
    }
  });
}
