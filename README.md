# PharmaInsight (Firebase Studio)

This is a Next.js starter project for PharmaInsight, a pharmacy logistics management system, built in Firebase Studio.

To get started, take a look at `src/app/page.tsx`.

## Running the Project Locally

This prototype is ready to be run on your local machine using Visual Studio Code or any other editor. Follow these steps to get it up and running.

### Prerequisites

- [Node.js](https://nodejs.org/) (version 20 or later)
- [npm](https://www.npmjs.com/) (usually comes with Node.js)

### 1. Clone and Install Dependencies

First, clone the repository from GitHub and install the necessary npm packages.

```bash
git clone <your-repository-url>
cd <your-project-directory>
npm install
```

### 2. Set Up Environment Variables (For AI Features)

The AI features in this app (like demand forecasting) are powered by Google's Gemini model through Genkit. To use them, you need a Google AI API key.

1.  **Create an API Key**:
    *   Go to the [Google AI Studio](https://aistudio.google.com/app/apikey) to create your API key.

2.  **Set Up the `.env` File**:
    *   In the project's root directory, you'll find a file named `.env.example`.
    *   Make a copy of this file and rename it to `.env`.
    *   Open the new `.env` file and paste your API key into it:

    ```
    GEMINI_API_KEY=your_api_key_here
    ```

This step is crucial. Without it, the AI-powered features will not work.

### 3. Running the Development Servers

This project requires two development servers to be running simultaneously:

-   **Next.js Server**: For the main application frontend.
-   **Genkit Server**: For the backend AI flows.

Open two separate terminal windows or tabs in your editor.

**In your first terminal, run the Next.js app:**

```bash
npm run dev
```

This will start the main application, usually on `http://localhost:9002`.

**In your second terminal, run the Genkit server:**

```bash
npm run genkit:watch
```

This command starts the Genkit server and automatically restarts it if you make any changes to the AI flow files (in `src/ai/flows/`).

### 4. Accessing the Application

Once both servers are running, you can open your browser and navigate to **`http://localhost:9002`** to use the application. All features, including login, database interactions, and AI forecasting, should now work on your local machine.
