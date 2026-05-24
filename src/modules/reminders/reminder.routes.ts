import { Router } from "express";

import { authMiddleware } from "../../middlewares/auth.middleware.js";

import * as reminderController from "./reminder.controller.js";

const router = Router();

/**
 * @swagger
 * /api-hamsa-reminders:
 *   post:
 *     summary: Create reminder
 *     tags:
 *       - Reminders
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - projectId
 *               - fireAt
 *             properties:
 *               title:
 *                 type: string
 *               body:
 *                 type: string
 *               projectId:
 *                 type: string
 *               fireAt:
 *                 type: string
 *     responses:
 *       201:
 *         description: Reminder created
 */
router.post(
  "/",
  authMiddleware,
  reminderController.createReminder
);

/**
 * @swagger
 * /api-hamsa-reminders:
 *   get:
 *     summary: Get user reminders
 *     tags:
 *       - Reminders
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum:
 *             - PENDING
 *             - FIRED
 *             - CANCELLED
 *
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum:
 *             - newest
 *             - soonest
 *             - latest
 *
 *     responses:
 *       200:
 *         description: Reminders fetched
 */
router.get(
  "/",
  authMiddleware,
  reminderController.getReminders
);

/**
 * @swagger
 * /api-hamsa-reminders/{id}:
 *   get:
 *     summary: Get reminder by ID
 *     tags:
 *       - Reminders
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Reminder fetched
 */
router.get(
  "/:id",
  authMiddleware,
  reminderController.getReminder
);

/**
 * @swagger
 * /api-hamsa-reminders/{id}:
 *   patch:
 *     summary: Update reminder
 *     tags:
 *       - Reminders
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *
 *               body:
 *                 type: string
 *
 *               fireAt:
 *                 type: string
 *
 *     responses:
 *       200:
 *         description: Reminder updated
 */
router.patch(
  "/:id",
  authMiddleware,
  reminderController.updateReminder
);

/**
 * @swagger
 * /api-hamsa-reminders/{id}:
 *   delete:
 *     summary: Cancel reminder
 *     tags:
 *       - Reminders
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *
 *     responses:
 *       200:
 *         description: Reminder cancelled
 */
router.delete(
  "/:id",
  authMiddleware,
  reminderController.deleteReminder
);

export default router;