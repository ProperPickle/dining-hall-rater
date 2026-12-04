# Dining Hall Rater

## Overview

A rating app that allows users to rate and leave a review on UCLA Dining Halls, see how others have rated the dining halls, and read other user reviews.

## Getting Started

Begin by cloning the repo

```
git clone https://github.com/ProperPickle/dining-hall-rater
```

### Frontend

Head to the frontend, and install the node dependencies

```
cd DiningHallRaterFrontend
npm install
```

Create a .env file, and put the local target URL you will be using to connect to the backend (following the .env.example file). \
For example, a backend running on port 3001 would assign VITE_API_TARGET_URL to http://localhost:3001 \
Remember this URL for the backend setup steps.

Run the frontend with the following command

```
npm run dev
```

### Backend

Head to the backend, and install the node dependencies

```
cd DiningHallRaterBackend
npm install
```

Create a .env file, and follow the .env.example file. Replace the placeholders with the appropriate keys. \
Your CLIENT_URL should be the port that the frontend application will run on. For instance, Vite's default frontend development port is 5173, so the URL should be http://localhost:5173 \
Assign the PORT variable to the same port number used in the frontend's VITE_API_TARGET_URL env variable. If you used http://localhost:3001 for this, assign PORT to 3001.

Confirmed to work for Node Version: 22.19.0.

Run the backend with the following command

```
npm run dev
```

## Testing

To run Playwright tests locally, first navigate to the root directory of the repository and run the following commands.

```
npm install
npx playwright install
```

You must then create a .env.test file. Configure its variables in the same structure as the .env.test.example file, making sure to use the keys for the test database and a test JWT key. **DO NOT USE THE DATABASE KEY AND JWT KEY THAT ARE USED IN PRODUCTION.** You can generate a random JWT key at https://randomkeygen.com/jwt-secret.

Before you run any tests, make sure that you are not running development on the frontend and/or backend (i.e. you stopped any active npm run dev processes in both). **Leaving either running while testing may cause tests to access the production database, which we do not want.** \
To run every test, use the following command

```
npx playwright test
```

To run a specific test file, use the following command

```
npx playwright test <test-file-name, such as newtest.spec.ts>
```

If you would like to run an individual test or a describe test block, use the following command

```
npx playwright test -g <regex to match test name(s)>
```

For instance, if you wished to run a test labeled "valid account deletion"

```
npx playwright test -g "\bvalid account deletion"
```

Alternatively, if you are developing in the VSCode editor, you can install Microsoft's "Playwright Test for VSCode" extension. This adds UI features that makes running individual tests and tracing through isolated test sessions easier.

## Architecture

### Component Diagram Frontend Components

![Component diagram of the dining hall rater](DiningHallRaterFrontend/src/assets/component_diagram_frontend.png)

### Component Diagram Backend Components

![Component diagram of the dining hall rater](DiningHallRaterFrontend/src/assets/component_diagram_backend.png)

### Sequence Diagram Viewing Reviews

![Component diagram of the dining hall rater](DiningHallRaterFrontend/src/assets/sequence_diagram_view_reviews.png)
