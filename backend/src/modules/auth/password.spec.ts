import { hashPassword, verifyPassword } from './password.js';

describe('password hashing', () => {
  it('accepts only the original password', async () => {
    const hash = await hashPassword('correct horse');

    await expect(verifyPassword('correct horse', hash)).resolves.toBe(true);
    await expect(verifyPassword('wrong horse', hash)).resolves.toBe(false);
  });

  it('salts equal passwords differently', async () => {
    expect(await hashPassword('same')).not.toBe(await hashPassword('same'));
  });

  it('rejects a malformed hash', async () => {
    await expect(verifyPassword('', '')).resolves.toBe(false);
  });
});
