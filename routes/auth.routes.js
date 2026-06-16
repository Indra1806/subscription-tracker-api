// auth.routes.js
// Routes for authentication (sign-up, sign-in, sign-out)

import express from "express";
import { signUp, signIn, signOut } from "../controllers/auth.controller.js";

const authRouter = express.Router();

// Base path: /api/v1/auth
authRouter.post("/sign-up", signUp);
authRouter.post("/sign-in", signIn);
authRouter.post("/sign-out", signOut);

export default authRouter;
