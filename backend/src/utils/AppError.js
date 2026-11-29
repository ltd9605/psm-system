export class AppError extends Error {
  constructor(message, statusCode, details) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    Error.captureStackTrace(this, this.constructor);
  }
}

export function normalizeAliases(value, aliases) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return value;
  const result = { ...value };
  for (const key of Object.keys(value)) {
    const name = key.split("[", 1)[0];
    if (!Object.hasOwn(aliases, name)) continue;
    const target = aliases[name] + key.slice(name.length);
    if (Object.hasOwn(result, target)) {
      throw new AppError(`Provide only one form of ${name}`, 400);
    }
    result[target] = result[key];
    delete result[key];
  }
  return result;
}

export function parseInteger(value, field, min = 1, max = 2147483647) {
  const number = typeof value === "string" && /^\d+$/.test(value) ? Number(value) : value;
  if (!Number.isSafeInteger(number) || number < min || number > max) {
    const fieldName = field.replace(/[A-Z]/g, (letter) => "_" + letter.toLowerCase()).replaceAll(" ", "_");
    throw new AppError(`${field} must be an integer between ${min} and ${max}`, 400,
      [{ field: fieldName, code: "INVALID_INTEGER" }]);
  }
  return number;
}

export function validateListFilters(filters, { ids = [], statuses, pagination = true } = {}) {
  const keys = ["search", ...ids, ...(statuses ? ["status"] : []), ...(pagination ? ["limit", "offset"] : [])];
  for (const key of Object.keys(filters)) {
    if (keys.some((name) => key.startsWith(name + "["))) throw new AppError("Invalid list filter", 400);
  }
  if (filters.search !== undefined && (typeof filters.search !== "string" || filters.search.length > 255)) {
    throw new AppError("Invalid search", 400);
  }
  if (statuses && filters.status !== undefined && filters.status !== "" &&
      (typeof filters.status !== "string" || !statuses.includes(filters.status.toUpperCase()))) {
    throw new AppError("Invalid status filter", 400);
  }
  for (const id of ids) {
    if (filters[id] !== undefined) parseInteger(filters[id], id);
  }
  if (!pagination) return;
  if (filters.limit !== undefined) parseInteger(filters.limit, "limit", 1, 100);
  if (filters.offset !== undefined) {
    parseInteger(filters.offset, "offset", 0);
    if (filters.limit === undefined) throw new AppError("offset requires limit", 400);
  }
}

export function validateDateRange(filters) {
  if (Object.keys(filters).some((key) => /^(startDate|endDate)\[/.test(key))) {
    throw new AppError("Date filters must be single values in YYYY-MM-DD format", 400);
  }
  for (const field of ["startDate", "endDate"]) {
    const value = filters[field];
    if (value === undefined) continue;
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
        value < "1000-01-01" || value > "9999-12-30") {
      throw new AppError(`${field} must be a valid date in YYYY-MM-DD format`, 400);
    }
    const date = new Date(`${value}T00:00:00.000Z`);
    if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
      throw new AppError(`${field} must be a valid calendar date`, 400);
    }
  }
  if (filters.startDate && filters.endDate && filters.startDate > filters.endDate) {
    throw new AppError("startDate must not be after endDate", 400);
  }
}
