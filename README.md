-PropHub Frontend

-Project Overview

PropHub is a property and tenancy management platform designed to simplify property management for landlords and tenants.

This repository contains the frontend application, which provides the user interface for interacting with the platform. It allows landlords and tenants to access property management, tenant information, payments, and maintenance features.

Live Demo

-PropHub Live Applicatio(https://prophub-frontend-teal.vercel.app/home)

Features

-Authentication
- User registration and login.
- Google authentication integration.
- Protected routes.
- Role-based access for landlords and tenants.

-Dashboard
- User dashboards.
- Role-based navigation.
- Access to relevant property management features.

Property Management
- Property management interface.
- Unit management.
- Property information.

Tenant Management
- Tenant information and management.
- Tenant-related dashboard functionality.
- Move-out notice management.

-Payment Management
- Rent payment interface.
- Payment history.
- Payment records.
- Paystack payment integration through the backend.

-Maintenance Management
- Maintenance request functionality.
- Maintenance management interface.

-Technologies Used

- React – Building reusable user interface components.
- JavaScript – Application functionality and logic.
- Vite – Frontend development and build tool.
- Tailwind CSS – Styling and responsive layouts.
- React Router – Application navigation.
- Lucide React – Icons.
- Vitest – Frontend testing.
- React Testing Library – Component testing.

Installation and Setup

Prerequisites:
- Node.js
- npm
- Git

1. Clone the repository:

git clone https://github.com/steveowaka/prophub-frontend.git

2. Navigate to the project directory:

cd prophub-frontend

3. Install dependencies:

npm install

4. Create a .env file in the project root:


VITE_API_URL=http://localhost:8000

For the deployed backend
VITE_API_URL=https://prophub-backend.vercel.app

5. Start the development server:

npm run dev

-Testing

Run the frontend test suite:

npm run test

To run tests once without watch mode:

npx vitest run

Project Structure

The frontend source code is organised inside the `src` directory.

- components – Reusable UI components.
- context – Shared application state and authentication context.
- layouts – Application layouts.
- pages– Application pages and views.

Deployment

The frontend application is deployed using Vercel.

Live Demo: [PropHub Frontend](https://prophub-frontend-teal.vercel.app/home)
Related Links

- Live Frontend Demo: [Open Application](https://prophub-frontend-teal.vercel.app/home)
  
