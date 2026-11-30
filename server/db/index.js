import db, { initSchema } from './schema.js';
import { seedDemoData, resetDemoData } from './demoData.js';

export function initializeDatabase() {
  initSchema();
  seedDemoData();
}

export { db, resetDemoData };
export default db;
