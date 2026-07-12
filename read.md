# Pulse

**Pulse** is an AI-powered research assistant that answers questions using only the knowledge provided by the user. It is designed to reduce hallucinations by grounding every response in the supplied context, making it suitable for research, education, and document-based question answering.

---

## Features

* 📄 Context-grounded question answering
* 🤖 LLM-powered responses
* 🔒 Reduced hallucinations through strict context usage
* 🐳 Dockerized for one-command setup
* ⚡ Simple and responsive web interface

---

## Tech Stack

### Backend

* Python
* FastAPI
* Gemini API

### Frontend

* HTML
* CSS
* JavaScript

### DevOps

* Docker
* Docker Compose

---

## Project Structure

```text
Pulse/
├── backend/
├── frontend/
├── Dockerfile
├── docker-compose.yml
├── requirements.txt
└── README.md
```

---

## Getting Started

### Prerequisites

* Docker
* Docker Compose

### Installation

Clone the repository:

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd Pulse
```

Create a `.env` file in the project root and add your Gemini API key:

```env
GEMINI_API_KEY=your_api_key_here
```

Start the application:

```bash
docker compose up --build
```

Once the containers are running, open your browser and visit the URL shown in the terminal (commonly `http://localhost:8000` or the port configured in your project).

---

## Usage

1. Launch the application.
2. Upload or provide the required context.
3. Ask a question related to that context.
4. Pulse generates an answer grounded only in the provided information.

---

## Example

**Context**

> Artificial Intelligence is transforming education by enabling personalized learning experiences.

**Question**

> How is AI changing education?

**Answer**

> According to the provided context, AI is changing education by enabling personalized learning experiences.

---

## Security

* API keys are stored in environment variables.
* Never commit your `.env` file to version control.

---

## Future Improvements

* Multi-document support
* Source highlighting and citations
* Conversation history
* PDF and DOCX uploads
* Improved retrieval pipeline
* Multi-model support

---

## Team

Built for a Hackathon by the Pulse team.

---

## License

This project is intended for educational and hackathon purposes.

## Environment Variables

Pulse requires a Gemini API key to function.

### 1. Create a `.env` file

In the project's root directory, create a file named `.env`.

### 2. Add your API key

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

Replace `your_gemini_api_key_here` with your actual Gemini API key.

> **Important:** Never commit your `.env` file or API keys to GitHub. If you are contributing to the project, create your own `.env` file locally using the format above.

### 3. Start the application

```bash
docker compose up --build
```

Docker Compose will automatically load the variables from the `.env` file when starting the application.

