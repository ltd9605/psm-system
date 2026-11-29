import { normalizeAliases } from "../utils/AppError.js";
import {
  registerCustomer,
  loginCustomer,
  loginEmployee,
  getCurrentUser,
} from "./auth.service.js";

export function currentUser(req, res) {
  return res.status(200).json({ data: getCurrentUser(req.user, req.account) });
}

export async function customerRegister(req, res) {
  const result = await registerCustomer(normalizeAliases(req.body, { full_name: "fullName" }));
  return res.status(201).json({
    message: "Register successfully",
    data: result,
  });
}

export async function customerLogin(req, res) {
  const { username, password } = req.body || {};
  const result = await loginCustomer(username, password);
  return res.status(200).json({ message: "Login successfully", data: result });
}

export async function employeeLogin(req, res) {
  const { username, password } = req.body || {};
  const result = await loginEmployee(username, password);
  return res.status(200).json({ message: "Login successfully", data: result });
}
