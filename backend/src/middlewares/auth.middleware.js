import jwt from "jsonwebtoken";
import { findAuthenticatedEmployeeById, findAuthenticatedCustomerById } from "../auth/auth.repository.js";

export function selfOnly(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ message: "Authentication required" });
  }
  if (
    req.user.userType !== "CUSTOMER" ||
    String(req.user.userId) !== String(req.params.id)
  ) {
    return res.status(403).json({ message: "Forbidden" });
  }
  next();
}

export function selfOrAdmin(req, res, next) {
  if (req.user?.userType === "EMPLOYEE" && req.user.role === "ADMIN") {
    return next();
  }
  return selfOnly(req, res, next);
}

export async function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;

  if (typeof authHeader !== "string" || !authHeader) {
    return res.status(401).json({
      message: "Authentication required",
    });
  }

  const [type, token, extra] = authHeader.split(" ");

  if (type !== "Bearer" || !token || extra !== undefined) {
    return res.status(401).json({
      message: "Invalid token format",
    });
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
  } catch {
    return res.status(401).json({
      message: "Invalid or expired token",
    });
  }
  if (!payload || typeof payload !== "object" ||
      !["CUSTOMER", "EMPLOYEE"].includes(payload.userType) ||
      !["string", "number"].includes(typeof payload.userId) ||
      !Number.isSafeInteger(Number(payload.userId)) || Number(payload.userId) <= 0) {
    return res.status(401).json({ message: "Invalid token identity" });
  }
  try {
    const userId = Number(payload.userId);
    if (payload.userType === "EMPLOYEE") {
      const employee = await findAuthenticatedEmployeeById(userId);
      if (!employee || employee.status !== "ACTIVE") {
        return res.status(401).json({ message: "Employee account is unavailable" });
      }
      if (!["ADMIN", "MANAGER", "EMPLOYEE"].includes(employee.role_name)) {
        return res.status(403).json({ message: "Employee role is not authorized" });
      }
      req.user = { userId, userType: "EMPLOYEE", role: employee.role_name };
      req.account = employee;
    } else {
      const customer = await findAuthenticatedCustomerById(userId);
      if (!customer) {
        return res.status(401).json({ message: "Customer account is unavailable" });
      }
      req.user = { userId, userType: "CUSTOMER" };
      req.account = customer;
    }
    return next();
  } catch (error) {
    return next(error);
  }
}
