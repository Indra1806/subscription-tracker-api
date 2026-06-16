// workflow.routes.js
import { Router } from "express";
import { sendReminders } from "../workflows/reminder.workflow.js";

console.log("✅ Workflow router module loaded."); // Debugging log

const workflowRouter = Router();

// Because this router is mounted at '/api/v1/workflow' in app.js,
// we define the '/send-reminders' endpoint which Upstash will call.
workflowRouter.post("/send-reminders", sendReminders);

// Add a test route to verify the router is working
workflowRouter.get("/test", (req, res) => {
  res.status(200).send("Workflow router test endpoint is working!");
});

export default workflowRouter;
