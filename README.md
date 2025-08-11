# Role App - Angular Frontend

This is the Angular frontend application for the Role-Based Access Control system. It provides a dashboard and UI for managing users, roles, and permissions by interacting with the backend API.

---

## Prerequisites

- Node.js (v22.15.0 or lts)  
- npm (comes with Node.js)  
- Angular CLI (latest version)  
- Backend API running and accessible (e.g., the PHP Role API)

---

## Setup Instructions

### 1. Install Node.js and npm

Download and install Node.js from [https://nodejs.org/](https://nodejs.org/) which includes npm.

#### Verify installation:
<!--  -->
    node -v
    npm -v

---

### 3. Install Angular CLI globally
Angular CLI helps you create, build, and manage Angular projects.
<!--  -->
    npm install -g @angular/cli
#### Verify installation:
<!--  -->
    ng version
### 4. Clone the repository
<!--  -->
    git clone https://github.com/yourusername/role_app_ui.git
    cd role_app_ui
### 4. Install project dependencies
<!--  -->
    npm install --force
### 6. Run the Angular development server
#### Start the app locally:
    npm start

#### By default, it will be available at:
http://localhost:4200


You can use the following default admin user to log in and test the API:

- **Email:** `admin@gmail.com`
- **Password:** `Admin@123`