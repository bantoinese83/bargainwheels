# BargainWheels

Welcome to BargainWheels, a Next.js application for buying and selling cars priced under $999. This project is built with Firebase, Next.js, React, ShadCN UI, and Tailwind CSS.

## Getting Started

This is a Next.js project bootstrapped with `create-next-app`.

### Prerequisites

-   Node.js (v18 or later)
-   npm

### Running the Development Server

First, install the dependencies:

```bash
npm install
```

Then, run the development server:

```bash
npm run dev
```

Open [http://localhost:9002](http://localhost:9002) with your browser to see the result.

## Project Structure

-   `src/app`: Contains the pages and layouts for the Next.js application using the App Router.
-   `src/components`: Contains reusable React components, including UI components from ShadCN.
-   `src/firebase`: Contains Firebase configuration, providers, and hooks for interacting with Firebase services.
-   `src/ai`: Contains Genkit flows for AI-powered features.
-   `src/lib`: Contains utility functions, type definitions, and other shared logic.

## Key Features

-   **User Authentication**: Secure sign-up and login with Firebase Authentication.
-   **Car Listings**: Users can browse, create, and manage car listings.
-   **Firestore Database**: All data is stored and managed in Firestore.
-   **AI-Powered Listing Assistant**: Get suggestions to improve your car listings using generative AI.
-   **Car Comparison**: Compare up to three cars side-by-side.
-   **Image Uploads**: Upload images using drag-and-drop, camera, or by pasting a URL.
