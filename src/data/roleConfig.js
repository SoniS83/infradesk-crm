export const ROLES = {
  super_admin: 'super_admin',
  sales_manager: 'sales_manager',
  sales_agent: 'sales_agent',
  telecaller: 'telecaller',
  marketing: 'marketing',
  support: 'support',
}

const FULL = { view: true, edit: true, delete: true, create: true }
const VIEW = { view: true, edit: false, delete: false, create: false }
const VIEW_EDIT = { view: true, edit: true, delete: false, create: true }
const NONE = { view: false, edit: false, delete: false, create: false }

export const ROLE_LABELS = {
  super_admin: 'Super Admin',
  sales_manager: 'Sales Manager',
  sales_agent: 'Sales Agent',
  telecaller: 'Tele-Caller',
  marketing: 'Marketing',
  support: 'Support',
}

export const roleConfig = {
  super_admin: {
    leads: FULL,
    pipeline: FULL,
    properties: FULL,
    agents: FULL,
    reports: FULL,
    calls: FULL,
    support: FULL,
    userManagement: FULL,
    companySettings: FULL,
    ads: FULL,
    settings: { view: true, edit: true },
  },
  sales_manager: {
    leads: FULL,
    pipeline: FULL,
    properties: VIEW_EDIT,
    agents: VIEW,
    reports: VIEW,
    calls: VIEW_EDIT,
    support: VIEW_EDIT,
    userManagement: NONE,
    companySettings: NONE,
    settings: { view: true, edit: true },
  },
  sales_agent: {
    leads: VIEW_EDIT,
    pipeline: VIEW_EDIT,
    properties: VIEW,
    agents: VIEW,
    reports: VIEW,
    calls: VIEW_EDIT,
    support: VIEW,
    userManagement: NONE,
    companySettings: NONE,
    settings: { view: true, edit: true },
  },
  telecaller: {
    leads: VIEW_EDIT,
    pipeline: VIEW,
    properties: VIEW,
    agents: NONE,
    reports: NONE,
    calls: FULL,
    support: VIEW,
    userManagement: NONE,
    companySettings: NONE,
    settings: { view: true, edit: true },
  },
  marketing: {
    leads: VIEW,
    pipeline: VIEW,
    properties: VIEW,
    agents: NONE,
    reports: VIEW,
    calls: NONE,
    support: VIEW,
    userManagement: NONE,
    companySettings: NONE,
    ads: FULL,
    settings: { view: true, edit: true },
  },
  support: {
    leads: VIEW,
    pipeline: VIEW,
    properties: VIEW,
    agents: NONE,
    reports: NONE,
    calls: VIEW,
    support: FULL,
    userManagement: NONE,
    companySettings: NONE,
    settings: { view: true, edit: true },
  },
}

export function can(role, module, action = 'view') {
  const cfg = roleConfig[role]
  if (!cfg) return false
  const mod = cfg[module]
  if (!mod) return false
  return !!mod[action]
}

export function isSuperAdmin(role) {
  return role === ROLES.super_admin
}
