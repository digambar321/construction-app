import bcrypt from 'bcryptjs';
import User from './models/User.js';
import Project from './models/Project.js';
import Customer from './models/Customer.js';
import Vendor from './models/Vendor.js';
import Contractor from './models/Contractor.js';
import Labour from './models/Labour.js';
import Material from './models/Material.js';
import Transaction from './models/Transaction.js';
import ContractRecord from './models/ContractRecord.js';
import {
  demoUsers,
  demoProjects,
  demoCustomers,
  demoVendors,
  demoContractors,
  demoLabour,
  demoMaterials,
  demoTransactions,
  demoContractRecords,
  company,
} from './demoData.js';

async function ensureCollectionSeed(Model, docs, companyId) {
  const count = await Model.countDocuments({ companyId });
  if (count > 0) {
    return;
  }

  for (const doc of docs) {
    await Model.create({ ...doc, companyId });
  }
}

export default async function seedDemoData() {
  const companyId = 'company-build-vihar';

  for (const user of demoUsers) {
    const existing = await User.findOne({ email: String(user.email).toLowerCase() });
    const passwordHash = await bcrypt.hash(user.email.includes('admin') ? 'Admin@123' : 'BuildVihar@123', 10);

    if (existing) {
      existing.companyId = companyId;
      existing.name = user.name;
      existing.mobile = user.mobile;
      existing.role = user.role;
      existing.authProvider = user.authProvider;
      existing.status = user.status;
      existing.passwordHash = passwordHash;
      await existing.save();
    } else {
      await User.create({
        ...user,
        companyId,
        email: String(user.email).toLowerCase(),
        passwordHash,
      });
    }
  }

  await ensureCollectionSeed(Project, demoProjects, companyId);
  await ensureCollectionSeed(Customer, demoCustomers, companyId);
  await ensureCollectionSeed(Vendor, demoVendors, companyId);
  await ensureCollectionSeed(Contractor, demoContractors, companyId);
  await ensureCollectionSeed(Labour, demoLabour, companyId);
  await ensureCollectionSeed(Material, demoMaterials, companyId);
  await ensureCollectionSeed(Transaction, demoTransactions, companyId);
  await ensureCollectionSeed(ContractRecord, demoContractRecords, companyId);

  const companyMeta = await User.findOne({ companyId, email: 'admin@buildvihar.com' });
  if (companyMeta && !companyMeta.companyName) {
    companyMeta.companyName = company.name;
    await companyMeta.save();
  }

  console.log('Demo data bootstrapped for Build Vihar');
}
