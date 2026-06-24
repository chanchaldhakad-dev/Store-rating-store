import { Request, Response, NextFunction } from "express";

export interface ValidationError {
  field: string;
  message: string;
}

export function validateEmail(email: string): string | null {
  if (!email) return "Email is required.";
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) return "Invalid email format.";
  return null;
}

export function validatePassword(password: string): string | null {
  if (!password) return "Password is required.";
  if (password.length < 8 || password.length > 16) {
    return "Password must be between 8 and 16 characters long.";
  }
  const hasUppercase = /[A-Z]/.test(password);
  if (!hasUppercase) {
    return "Password must contain at least one uppercase letter.";
  }
  // Check for any non-alphanumeric character or special characters like !@#$%^&*(),.?":{}|<>
  const hasSpecial = /[^A-Za-z0-9]/.test(password);
  if (!hasSpecial) {
    return "Password must contain at least one special character.";
  }
  return null;
}

export function validateName(name: string): string | null {
  if (!name) return "Name is required.";
  if (name.length < 20 || name.length > 60) {
    return "Name must be between 20 and 60 characters long.";
  }
  return null;
}

export function validateAddress(address: string): string | null {
  if (!address) return "Address is required.";
  if (address.length > 400) {
    return "Address cannot exceed 400 characters.";
  }
  return null;
}

// Middleware for validating signup requests
export function validateSignupBody(req: Request, res: Response, next: NextFunction): void {
  const { name, email, password, address, role } = req.body;
  const errors: ValidationError[] = [];

  const nameError = validateName(name);
  if (nameError) errors.push({ field: "name", message: nameError });

  const emailError = validateEmail(email);
  if (emailError) errors.push({ field: "email", message: emailError });

  const passwordError = validatePassword(password);
  if (passwordError) errors.push({ field: "password", message: passwordError });

  const addressError = validateAddress(address);
  if (addressError) errors.push({ field: "address", message: addressError });

  if (role && !["admin", "user", "store_owner"].includes(role)) {
    errors.push({ field: "role", message: "Role must be 'admin', 'user', or 'store_owner'." });
  }

  if (errors.length > 0) {
    res.status(400).json({ success: false, message: "Validation failed.", errors });
    return;
  }
  next();
}

// Middleware for validating store creation body
export function validateStoreBody(req: Request, res: Response, next: NextFunction): void {
  const { name, email, address } = req.body;
  const errors: ValidationError[] = [];

  if (!name || name.trim().length === 0) {
    errors.push({ field: "name", message: "Store name is required." });
  }

  const emailError = validateEmail(email);
  if (emailError) errors.push({ field: "email", message: emailError });

  const addressError = validateAddress(address);
  if (addressError) errors.push({ field: "address", message: addressError });

  if (errors.length > 0) {
    res.status(400).json({ success: false, message: "Validation failed.", errors });
    return;
  }
  next();
}

// Middleware for password change body
export function validatePasswordChangeBody(req: Request, res: Response, next: NextFunction): void {
  const { oldPassword, newPassword } = req.body;
  const errors: ValidationError[] = [];

  if (!oldPassword) {
    errors.push({ field: "oldPassword", message: "Current password is required." });
  }

  const newPasswordError = validatePassword(newPassword);
  if (newPasswordError) {
    errors.push({ field: "newPassword", message: newPasswordError });
  }

  if (errors.length > 0) {
    res.status(400).json({ success: false, message: "Validation failed.", errors });
    return;
  }
  next();
}
