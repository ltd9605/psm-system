import { AppError } from "../utils/AppError.js";

const API_VERSION_HEADER = "X-PSM-API-Version";
const ERROR_CODES = {
  400: "VALIDATION_ERROR",
  401: "UNAUTHENTICATED",
  403: "FORBIDDEN",
  404: "NOT_FOUND",
  405: "METHOD_NOT_ALLOWED",
  409: "CONFLICT",
  413: "PAYLOAD_TOO_LARGE",
  429: "RATE_LIMITED",
  500: "INTERNAL_ERROR",
  503: "UNAVAILABLE",
};

function snakeCase(value) {
  if (Array.isArray(value)) return value.map(snakeCase);
  if (!value || typeof value !== "object" || value instanceof Date) return value;
  return Object.fromEntries(Object.entries(value).map(([key, entry]) => [
    key.replace(/[A-Z]/g, (letter) => "_" + letter.toLowerCase()),
    snakeCase(entry),
  ]));
}

function apiEnvelope(body, status) {
  if (status >= 400) {
    return {
      error: {
        code: ERROR_CODES[status] ?? (status >= 500 ? "INTERNAL_ERROR" : "REQUEST_ERROR"),
        message: status === 500 ? "Internal Server Error" : body?.error ?? body?.message ?? "Request failed",
        ...(status < 500 && Array.isArray(body?.details) && { details: body.details }),
      },
    };
  }
  if (body === null || Array.isArray(body) || typeof body !== "object") {
    return { data: snakeCase(body) };
  }
  const { message, pagination, ...fields } = body;
  const keys = Object.keys(fields);
  let data = keys.length ? fields : null;
  if (Object.hasOwn(fields, "data")) data = fields.data;
  else if (keys.length === 1 && keys[0] === "order") data = fields.order;
  return {
    data: snakeCase(data),
    ...(pagination !== undefined && { pagination: snakeCase(pagination) }),
  };
}

export function formatApiResponse(req, res, next) {
  res.vary(API_VERSION_HEADER);
  if (req.get(API_VERSION_HEADER) === "2") {
    res.set(API_VERSION_HEADER, "2");
    const json = res.json;
    res.json = function (body) {
      return json.call(this, apiEnvelope(body, this.statusCode));
    };
  }
  next();
}

export function apiNotFound(req, res, next) {
  if (req.get(API_VERSION_HEADER) !== "2") return next();
  return res.status(404).json({ error: "Endpoint not found" });
}

export function errorHandler(err, req, res, next) {
  let statusCode = 500;
  let message = "Internal Server Error";
  if (err instanceof AppError && Number.isInteger(err.statusCode) &&
      err.statusCode >= 400 && err.statusCode < 500) {
    statusCode = err.statusCode;
    message = err.message;
  } else if (err.code === "ER_DUP_ENTRY") {
    statusCode = 409;
    message = "Resource already exists";
  } else if (["ER_NO_REFERENCED_ROW_2", "ER_ROW_IS_REFERENCED_2"].includes(err.code)) {
    statusCode = 409;
    message = "Resource is unavailable or still referenced";
  } else if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Invalid JSON body";
  } else if (err.type === "entity.too.large") {
    statusCode = 413;
    message = "Request body is too large";
  }
  const code = typeof err.code === "string" && /^[A-Z][A-Z0-9_]{0,63}$/.test(err.code)
    ? err.code : undefined;
  const stack = typeof err.stack === "string"
    ? err.stack.split("\n").filter((line) => /^\s+at .*:\d+:\d+\)?$/.test(line)).slice(0, 8)
    : [];
  console.error("[Request error]", { statusCode, code, method: req.method, route: req.route?.path, stack });
  if (res.headersSent) return next(err);
  if (req.get(API_VERSION_HEADER) === "2" && err instanceof AppError && statusCode < 500 && err.details) {
    return res.status(statusCode).json({ error: message, details: err.details });
  }
  return res.status(statusCode).json({ error: message });
}
