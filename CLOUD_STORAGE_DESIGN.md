# AeroLink Airport Management System: Cloud Access & Authentication Architecture

Access to cloud storage and system data within the AeroLink ecosystem is strictly governed by a secure, credential-based authentication framework. This ensures that sensitive airport assets are protected from unauthorized retrieval or exposure.

## 1. Authentication Framework
The gateway to all system resources is a robust login process managed through the primary management dashboard.

*   **Credential Entry**: Users must authenticate via the frontend interface using a valid **Username/Email** and **Password**.
*   **Database Validation**: The backend validates entered credentials against encrypted records in the **Cloud Database**.
*   **Session Management**: Upon successful validation, the backend issues a secure session or token (JWT) that defines the user's scope of access.

## 2. Cloud Storage Access Protocol
Cloud storage is treated as a protected internal resource, isolated from direct public exposure.

*   **URL Privacy**: Direct access to cloud storage objects via absolute URLs is strictly prohibited and blocked at the infrastructure level.
*   **Credential Masking**: Cloud storage usernames, passwords, and API keys are **never** exposed in browser URLs or client-side code.
*   **Authorized Retrieval**: Only users with a validated session and the appropriate RBAC permissions can trigger the backend to retrieve or stream cloud-stored assets.

## 3. Data Flow & Retrieval
The retrieval process is intermediated by the secure backend layer to maintain isolation.

1.  **User Authentication**: Interaction begins with a secure login.
2.  **Credential Verification**: Backend performs a Bcrypt-based hash comparison against the database.
3.  **Authorized Request**: An authenticated user requests a resource (e.g., a flight report or signage video).
4.  **Backend Fetching**: Depending on the request, the backend fetches data from:
    *   **Cloud Storage**: For multimedia, binary reports, and large documents.
    *   **Cloud Database**: For structured records, operational logs, and system entries.
5.  **Secure Delivery**: Data is presented to the user via manual dashboard entries or secure GET requests.

## 4. Security & Serverless Architecture
*   **Credential Management**: System-level cloud access keys are stored exclusively in **Environment Variables (ENV)** on the server side.
*   **Serverless Scaling**: The system leverages a **serverless architecture**, enabling secure, high-speed data handling that scales automatically with airport traffic.
*   **Encryption**: All sensitive data is encrypted at rest in the database and in transit between the cloud layers.

## 5. Summary of Access Rules
| Rule | Implementation Strategy |
| :--- | :--- |
| **No Direct Access** | Cloud storage URLs are inaccessible without backend authorization. |
| **Identity First** | Mandatory login with Username/Password before any data retrieval. |
| **Server-Side Security** | All cloud storage keys are managed on the server side, never the client side. |
| **RBAC Integration** | Every data fetch is cross-referenced with the user's role-based permissions. |
