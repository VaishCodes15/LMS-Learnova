import express from "express";
import { submitContactMessage } from "../controllers/contact.controller.js";

const router = express.Router();

// public: anyone (logged in or not) can contact support
router.route("/").post(submitContactMessage);

export default router;
