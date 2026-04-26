# ReadyOn Time-Off Microservice

This repository contains the solution for the ReadyOn Time-Off Microservice assessment. It provides a robust, NestJS-based backend system designed to handle employee time-off requests while maintaining synchronization with a Human Capital Management (HCM) system serving as the Source of Truth.

## Key Features Implemented

*   **RESTful Endpoints**: Dedicated endpoints for creating/managing time-off requests and querying balances.
*   **Synchronization**: Batch and realtime synchronization endpoints to ingest updates from the HCM system.
*   **Shadow Balances**: Local SQLite database storing optimistic shadow balances to provide instant feedback to the user without relying on synchronous, blocking calls to the HCM on every view.
*   **Defensive HCM Adapter**: HCM API interactions are wrapped with error handling. If the HCM goes down, the system handles it gracefully, keeping the requests in a `PENDING_HCM` state for later reconciliation.
*   **Idempotency**: Time-off requests sent to the HCM include a generated idempotency key.
*   **Robust Testing**: Comprehensive unit tests covering business logic and edge cases in the services and adapters.

## Tech Stack

*   **Framework**: NestJS
*   **Database**: SQLite via TypeORM
*   **Testing**: Jest & Supertest
*   **Language**: TypeScript

---

## 🚀 Getting Started

### 1. Prerequisites
Ensure you have the following installed:
*   [Node.js](https://nodejs.org/en/download/) (v16 or higher recommended)
*   npm (v8 or higher)

### 2. Installation
Navigate into the root of the project and install the dependencies:
```bash
npm install
```

### 3. Running the Application

The system relies on two servers running simultaneously: The main Time-Off microservice and the Mock HCM server.

**Terminal 1: Start the Mock HCM Server**
This simulates the external HCM system (like Workday/SAP) on port `3001`.
```bash
npm run mock-hcm
```

**Terminal 2: Start the Time-Off Microservice**
This starts the NestJS microservice on port `3000` (default).
```bash
npm run start:dev
```

---

## 🧪 Testing Guide

### 1. Automated Testing
The value of agentic development lies in rigorous testing. Run the test suite to verify the core logic:
```bash
# Run unit tests
npm test

# Run tests with coverage
npm run test -- --coverage
```

### 2. Step-by-Step Manual Testing (cURL / Postman)

You can test the endpoints manually using `curl` or tools like Postman/Insomnia. Ensure both servers (`mock-hcm` and `start:dev`) are running.

#### **A. Checking a Balance**
Checks the local shadow balance for an employee at a location.
```bash
curl http://localhost:3000/balances/emp-001/loc-100
```
*Expected Output: A JSON object showing `balance`, `reserved`, and `stale` flags (initially balance is 0).*

#### **B. Realtime HCM Synchronization (Simulating a Work Anniversary)**
Simulate the HCM system pushing a new balance (e.g., 10 days) to our microservice.

**For Mac/Linux (Bash):**
```bash
curl -X POST http://localhost:3000/sync/realtime \
  -H "Content-Type: application/json" \
  -d '{"employeeId": "emp-001", "locationId": "loc-100", "balance": 10, "version": 1}'
```

**For Windows (PowerShell):**
```powershell
curl.exe -X POST http://localhost:3000/sync/realtime -H "Content-Type: application/json" -d "{\"employeeId\": \"emp-001\", \"locationId\": \"loc-100\", \"balance\": 10, \"version\": 1}"
```
*Check the balance again using step A, you should now see a balance of `10`.*

#### **C. Creating a Time-Off Request**
Submit a request for 2 days of time off.

**For Mac/Linux (Bash):**
```bash
curl -X POST http://localhost:3000/time-off-requests \
  -H "Content-Type: application/json" \
  -d '{
    "employeeId": "emp-001",
    "locationId": "loc-100",
    "startDate": "2024-07-01",
    "endDate": "2024-07-02",
    "days": 2
  }'
```

**For Windows (PowerShell):**
```powershell
curl.exe -X POST http://localhost:3000/time-off-requests -H "Content-Type: application/json" -d "{\"employeeId\": \"emp-001\", \"locationId\": \"loc-100\", \"startDate\": \"2024-07-01\", \"endDate\": \"2024-07-02\", \"days\": 2}"
```
*Expected Output: `{"id": "TO-...", "status": "APPROVED", "hcmRefId": "..."}`. The microservice reserves the balance locally, deducts from the mock HCM, and approves the request.*

*Check the balance again (Step A): The balance should now be `8` and reserved `2`.*

#### **D. Approving / Canceling a Request**
If you need to transition a request's state, you can hit the patch endpoints using the `id` returned from Step C.
```bash
# Cancel Request
curl -X PATCH http://localhost:3000/time-off-requests/<REPLACE_WITH_ID>/cancel
```
*Check the balance again (Step A): The 2 reserved days should be released back to the available balance.*

#### **E. Batch Synchronization**
Simulate a nightly batch job pushing multiple balances from the HCM.

**For Mac/Linux (Bash):**
```bash
curl -X POST http://localhost:3000/sync/batch \
  -H "Content-Type: application/json" \
  -d '{
    "balances": [
      {"employeeId": "emp-001", "locationId": "loc-100", "balance": 15, "version": 2},
      {"employeeId": "emp-002", "locationId": "loc-100", "balance": 5, "version": 1}
    ]
  }'
```

**For Windows (PowerShell):**
```powershell
curl.exe -X POST http://localhost:3000/sync/batch -H "Content-Type: application/json" -d "{\"balances\": [{\"employeeId\": \"emp-001\", \"locationId\": \"loc-100\", \"balance\": 15, \"version\": 2}, {\"employeeId\": \"emp-002\", \"locationId\": \"loc-100\", \"balance\": 5, \"version\": 1}]}"
```

---

## 📁 Deliverables Checklist

- [x] **Technical Requirement Document (TRD)**: Located in `TRD.md`.
- [x] **Codebase**: Fully functioning NestJS and SQLite backend.
- [x] **Test Cases**: Full coverage unit tests located in `/test/unit`.
- [x] **README**: This setup and execution guide.

## Preparing the Submission Zip
Before uploading to the Google Form, package the project securely by excluding unnecessary folders:

1. Delete the `node_modules` folder, `dist` folder, and `coverage` folder to keep the zip file size small (under 50mb).
2. Zip the root directory.
3. Submit the zip file!
