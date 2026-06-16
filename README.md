![banner-image](image.png)

<div align = center>
 <h1> SUBS-TRACKER: Subscription Management & Reminder System </h1>
 </div>

## Table of Contents
1.  Project Overview
2.  Features
3.  Technologies Used
4.  Prerequisites
5.  Installation
6.  Configuration
7.  Running the Application
8.  Project Structure
9.  Workflow Design: Subscription Reminder
10. API Endpoints
11. Future Enhancements
12. Contributing
13. License



## 1. Project Overview

SUBS-TRACKER is a backend application designed to help users manage their subscriptions and receive timely renewal reminders. It leverages a robust workflow engine to schedule and execute reminders based on predefined intervals before a subscription's renewal date. This system aims to prevent unexpected charges and provide users with control over their recurring expenses.


## 2. Features

-   **Subscription Management:** Store and retrieve subscription details (service name, renewal date, status, etc.).
-   **Automated Renewal Reminders:** Schedule and send reminders to users days before their subscription renewal.
-   **Flexible Reminder Intervals:** Configurable reminder intervals (e.g., 7, 5, 2, 1 days before renewal).
-   **Scalable Workflow Engine:** Utilizes Upstash Workflow for reliable and scalable background task execution.
-   **User Association:** Subscriptions are linked to users for personalized tracking.



## 3. Technologies Used

-   **Node.js:** JavaScript runtime environment.
-   **Express.js:** Web application framework for Node.js (used for workflow serving).
-   **MongoDB:** NoSQL database for storing subscription and user data.
-   **Mongoose:** MongoDB object data modeling (ODM) for Node.js.
-   **Upstash Workflow:** Serverless workflow engine for orchestrating long-running processes.
-   **Day.js:** Lightweight JavaScript date library for parsing, validating, manipulating, and formatting dates.
-   **Nodemon:** Utility that monitors for any changes in your source and automatically restarts your server (for development).


## 4. Prerequisites

Before you begin, ensure you have met the following requirements:

-   **Node.js:** Version 18 or higher (current project uses v22.14.0).
    -   Download Node.js
-   **npm** or **Yarn:** Package manager for Node.js.
    -   `npm` comes with Node.js.
    -   Install Yarn
-   **MongoDB:** A running MongoDB instance (local or cloud-hosted like MongoDB Atlas).
    -   Install MongoDB Community Edition
    -   MongoDB Atlas
-   **Upstash Account:** Required for using Upstash Workflow.
    -   Sign up for Upstash



## 5. Installation

Follow these steps to get the project up and running on your local machine:

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/Indra1806/SUBS-TRACKER.git
    cd SUBS-TRACKER
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    # OR
    yarn install
    ```


## 6. Configuration

Create a `.env` file in the root directory of the project and add the following environment variables:

```dotenv
# MongoDB Connection URI
MONGO_URI=mongodb://localhost:27017/subs-tracker

# Upstash Workflow Credentials
# Find these in your Upstash Console under Workflow -> API Keys
UPSTASH_WORKFLOW_API_KEY=your_upstash_workflow_api_key
UPSTASH_WORKFLOW_API_URL=https://qstash.upstash.io

# Base URL of the server (use a public URL like ngrok for local Upstash testing)
SERVER_URL=http://localhost:5000

# Port for the Express server
PORT=5000

# (Optional) Email Service Credentials for triggerReminder function
# SENDGRID_API_KEY=your_sendgrid_api_key
# SENDER_EMAIL=no-reply@subs-tracker.com
```


## 7. Running the Application

### Development Mode

To run the application in development mode with `nodemon` for automatic restarts:

```bash
npm run dev
# OR
yarn dev
```

### Production Mode

To run the application in production mode:

```bash
npm start
# OR
yarn start
```


## 8. Project Structure

```
SUBS-TRACKER/
├── models/
│   └── subscription.model.js   # Mongoose schema for subscriptions
├── routes/
│   └── workflow.routes.js      # API routes related to workflows
├── workflows/
│   └── reminder.workflow.js    # Upstash workflow for sending renewal reminders
├── .env                        # Environment variables (not committed to Git)
├── package.json                # Project dependencies and scripts
├── server.js                   # Main application entry point
└── README.md                   # This file
```


## 9. Workflow Design: Subscription Reminder

The core of the reminder system is orchestrated by the `reminder.workflow.js` file, powered by Upstash Workflow.

```mermaid
graph TD
    A[API Endpoint Trigger: /api/workflow/send-reminders] --> B{Receive subscriptionId};
    B --> C[Fetch Subscription Details from MongoDB];
    C --> D{Is Subscription Active and Exists?};
    D -- No --> E[Log & Exit];
    D -- Yes --> F{Is Renewal Date in the Future?};
    F -- No --> E;
    F -- Yes --> G[Iterate through REMINDERS (7, 5, 2, 1 days before)];
    G --> H{Calculate Reminder Date};
    H --> I{Is Reminder Date in Future?};
    I -- Yes --> J[Upstash: context.sleepUntil(Reminder Date)];
    J --> K{Is Current Date still before Renewal Date?};
    I -- No --> K;
    K -- Yes --> L[Upstash: context.run(triggerReminder)];
    L --> M[Log Reminder Sent (Email/SMS Placeholder)];
    K -- No --> G;
    M --> G;
    G --> N[Workflow Complete];
```

**Explanation:**
1.  An external system (e.g., a cron job, an admin panel, or another service) triggers the workflow by calling the `/api/workflow/send-reminders` endpoint with a `subscriptionId`.
2.  The workflow fetches the subscription details from the database.
3.  It performs checks to ensure the subscription is active and its renewal date hasn't passed.
4.  It then iterates through a predefined list of reminder intervals (e.g., 7, 5, 2, 1 days before renewal).
5.  For each interval, it calculates the specific date for that reminder.
6.  If a reminder date is in the future, the workflow `sleeps` until that date using `context.sleepUntil`. This is a powerful feature of Upstash Workflow, allowing long-running, stateful processes without consuming server resources during the wait.
7.  Once the `sleepUntil` period ends (or if the reminder date was in the past but still before renewal), the `triggerReminder` function is executed within `context.run`.
8.  The `triggerReminder` function currently logs the reminder but is designed to be extended with actual email or SMS sending capabilities.


## 10. API Endpoints

While a full API documentation is not yet available, the primary endpoint for interacting with the reminder workflow is:

### `POST /api/workflow/send-reminders`

-   **Description:** Initiates the subscription renewal reminder workflow for a specific subscription.
-   **Request Body (JSON):**
    ```json
    {
      "subscriptionId": "your_subscription_id"
    }
    ```
-   **Response:**
    ```json
    {
      "success": true,
      "workflowId": "upstash_workflow_instance_id"
    }
    ```
    Or an error object if the workflow fails to start.


## 11. Future Enhancements

-   **Email/SMS Integration:** Implement actual email (e.g., SendGrid, Nodemailer) or SMS (e.g., Twilio) sending in the `triggerReminder` function.
-   **User Authentication:** Add user registration, login, and authentication (e.g., JWT) to secure API endpoints.
-   **Frontend Application:** Develop a user interface (e.g., React, Vue, Angular) to manage subscriptions and view reminders.
-   **More Reminder Types:** Implement other types of reminders (e.g., payment failed, subscription expired).
-   **Admin Panel:** Create an admin interface for managing users and subscriptions.
-   **Error Handling & Retries:** Implement more robust error handling and retry mechanisms for external API calls (e.g., email service).
-   **Testing:** Add unit, integration, and end-to-end tests.
-   **Dockerization:** Containerize the application using Docker for easier deployment.


## 12. Contributing

Contributions are welcome! Please follow these steps:

1.  Fork the repository.
2.  Create a new branch (`git checkout -b feature/your-feature-name`).
3.  Make your changes.
4.  Commit your changes (`git commit -m 'Add new feature'`).
5.  Push to the branch (`git push origin feature/your-feature-name`).
6.  Open a Pull Request.


## 13. License

This project is licensed under the MIT License - see the `LICENSE` file for details. (Note: You might need to create a `LICENSE` file if you haven't already).