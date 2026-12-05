import { DEPARTMENT_CATEGORY_MAP } from '../../utils/constants.js';
import {
  findDepartmentByNameOrCategory,
  listUsers,
} from '../store/dataStore.js';

export async function routeComplaintToDepartment({
  category,
  suggestedDepartmentName,
  area = '',
}) {
  const mappedName =
    suggestedDepartmentName ||
    DEPARTMENT_CATEGORY_MAP[category] ||
    'Sanitation Department';

  const department = await findDepartmentByNameOrCategory(mappedName, category);

  // Suggest an officer belonging to the routed department, or fall back to any active officer
  const officers = await listUsers({ role: 'officer' });
  let suggestedOfficer = null;
  if (department && officers.length > 0) {
    suggestedOfficer =
      officers.find(
        (o) =>
          o.departmentId && String(o.departmentId) === String(department._id)
      ) ||
      officers.find((o) =>
        area ? (o.area || '').toLowerCase().includes(area.toLowerCase()) : false
      ) ||
      officers[0];
  }

  return {
    department,
    suggestedOfficer,
    routingRule: `${category} → ${department?.name || mappedName}`,
  };
}
