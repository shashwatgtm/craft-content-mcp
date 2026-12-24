import { suite } from './matrix.mjs';
import { snapshots } from './snapshots.mjs';
await snapshots(await suite('current'), 'current');
