import express from "express";
import { User } from "../models/User.js";
import {
  userCreateSchema,
  userUpdateSchema,
} from "../validators/userValidator.js";
import {
  validateIdParam,
  handleValidationErrors,
} from "../middleware/validation.js";

const router = express.Router();

// Create
router.post("/", async (req, res, next) => {
  try {
    const value = await userCreateSchema.validateAsync(req.body, {
      abortEarly: false,
    });
    const existed = await User.findOne({
      $or: [{ email: value.email }, { phone: value.phone }],
    }).lean();

    if (existed) return res.status(409).json({ error: "Same user already exists with email or phone" });
    const user = await User.create(value);
    res.status(201).json({ user });
  } catch (err) {
    next(err);
  }
});

// List with pagination and search
router.get("/", async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 10));
    const q = (req.query.q || "").trim();
    const filter = q ? { $text: { $search: q } } : {};

    const [items, total] = await Promise.all([
      User.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      User.countDocuments(filter),
    ]);

    res.json({ items, page, limit, total });
  } catch (err) {
    next(err);
  }
});

// Update
router.put(
  "/:id",
  validateIdParam,
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const value = await userUpdateSchema.validateAsync(req.body, {
        abortEarly: false,
      });
      const updated = await User.findByIdAndUpdate(req.params.id, value, {
        new: true,
        runValidators: true,
      }).lean();
      if (!updated) return res.status(404).json({ error: "User not found" });
      res.json({ user: updated });
    } catch (err) {
      next(err);
    }
  }
);

// Delete
router.delete(
  "/:id",
  validateIdParam,
  handleValidationErrors,
  async (req, res, next) => {
    try {
      const deleted = await User.findByIdAndDelete(req.params.id).lean();
      if (!deleted) return res.status(404).json({ error: "User not found" });
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
