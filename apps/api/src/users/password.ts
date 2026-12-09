import { compare, hash, hashSync } from 'bcryptjs';

const ROUNDS = 12;

const TIMING_DECOY = hashSync('timing-decoy', ROUNDS);

export const hashPassword = (plain: string): Promise<string> =>
  hash(plain, ROUNDS);

export const verifyPassword = (
  plain: string,
  hashed: string | null | undefined,
): Promise<boolean> => compare(plain, hashed ?? TIMING_DECOY);
