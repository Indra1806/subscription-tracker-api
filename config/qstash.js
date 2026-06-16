// c:\Users\indra\SUBS-TRACKER\config\qstash.js
// Centralized Upstash Workflow client initialization

import {
    UPSTASH_WORKFLOW_API_KEY,
    UPSTASH_WORKFLOW_API_URL
} from "./env.js"; // Import environment variables

import { Client } from "@upstash/workflow"; // Import the Workflow client class

// Export a single, initialized instance of the Workflow client
export const workflowClient = new Client({
    baseUrl: UPSTASH_WORKFLOW_API_URL,
    token: UPSTASH_WORKFLOW_API_KEY,
});