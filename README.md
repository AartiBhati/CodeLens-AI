# CodeLens AI

An AI-powered GitHub codebase intelligence platform that helps developers understand, explore, and interact with repositories using natural-language questions.

CodeLens AI combines Retrieval-Augmented Generation (RAG), event-driven architecture, semantic code search, and an interactive code workspace.

## 🎥 Project Demonstration

Experience CodeLens AI in action — from asynchronous
repository indexing to intelligent codebase conversations,
real-time AI responses, and source-level exploration.

[![CodeLens AI Project Demo](assets/demo-thumbnail.png)](https://youtu.be/BKLRyGfgXqY)

<p align="center">
  <a href="https://youtu.be/BKLRyGfgXqY">
    <img src="https://img.shields.io/badge/Watch_Live_Demo-YouTube-red?style=for-the-badge&logo=youtube&logoColor=white" alt="Watch Demo"/>
  </a>
</p>

### Features Demonstrated

- Project and repository management
- Asynchronous repository indexing using Apache Kafka
- RAG-powered codebase conversations
- Real-time AI response streaming using SSE
- Integrated file explorer and Monaco Editor
- Selected-code querying
- Interactive source citations

## Features

- Modern landing page and interactive dashboard
- JWT authentication and resource-level authorization
- Project and GitHub repository management
- Asynchronous repository indexing using Apache Kafka
- Function and class-aware code chunking
- Semantic search using Qdrant vector database
- Lexical reranking for improved code retrieval
- Interactive repository file explorer
- Single-file and multi-file AI querying
- Monaco Editor with syntax highlighting
- Exact source viewing from indexed Git commits
- Selected-line AI querying
- Clickable source citations
- Real-time AI response streaming using SSE
- Persistent conversations and history summarization
- Redis caching, rate limiting and token blacklisting
- Configurable LLM and embedding providers
- Docker-based deployment and Jenkins CI/CD pipeline

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, Tailwind CSS, Framer Motion |
| Code Editor | Monaco Editor |
| Backend | Python, FastAPI, Pydantic |
| ORM | SQLAlchemy Async |
| Migrations | Alembic |
| Database | PostgreSQL |
| Vector Database | Qdrant |
| Cache | Redis |
| Message Broker | Apache Kafka |
| AI Framework | LangChain |
| LLM Providers | Groq, Hugging Face, OpenAI, Gemini |
| Embeddings | BAAI/bge-small-en-v1.5 (default) |
| Streaming | Server-Sent Events |
| Reverse Proxy | Nginx |
| DevOps | Docker, Docker Compose, Jenkins |
| Testing | Pytest, HTTPX, Fakeredis |

## System Architecture

    React Frontend / Monaco Editor
                 |
                 v
           Nginx Gateway
                 |
                 v
            FastAPI API
                 |
        +--------+--------+
        |        |        |
    PostgreSQL Redis   Kafka
                          |
                          v
                   Indexing Worker
                          |
                    GitHub Clone
                          |
                     Code Chunking
                          |
                     Embeddings
                          |
                          v
                     Qdrant DB

    AI Question
         |
         v
    Query Embedding
         |
    Semantic Retrieval
         |
    Lexical Reranking
         |
    Context Construction
         |
         LLM
         |
    SSE Streaming Response

## Repository Indexing Workflow

1. The user connects a GitHub repository.
2. FastAPI validates ownership and creates an indexing job.
3. The API publishes the job to Kafka and returns HTTP 202.
4. The indexing worker consumes the event.
5. The worker clones the repository and identifies supported files.
6. Source code is divided into meaningful chunks.
7. Embeddings are generated and stored in Qdrant.
8. Repository metadata and indexing status are updated in PostgreSQL.
9. The repository becomes available for AI querying.

The asynchronous architecture prevents repository indexing from blocking HTTP requests.

## RAG Pipeline

1. Authenticate the user and validate repository ownership.
2. Convert the question into an embedding.
3. Retrieve repository-scoped code chunks from Qdrant.
4. Apply lexical reranking and relevance filtering.
5. Construct the prompt using retrieved code context.
6. Generate an answer using the configured LLM.
7. Stream the response using Server-Sent Events.
8. Return source references and persist the conversation.

The pipeline is designed to ground answers in repository context.

## File-Aware AI Workspace

The interactive workspace supports:

- Browsing and searching repository files
- Selecting multiple files as AI context
- Viewing exact source code using Monaco Editor
- Selecting specific lines of code
- Asking questions about selected code
- Navigating to source locations from AI citations

Exact source files are retrieved from the indexed Git commit through a shared repository volume.

The worker has write access to this volume, while the backend mounts it read-only.

Selected-line queries bypass semantic retrieval and use the selected source code directly as context.

## AI Capabilities

- Ask Codebase
- Explain File
- Generate Documentation
- Architecture Analyzer
- Bug Investigation
- Related Files

## Database Design

PostgreSQL stores application and transactional data:

- users
- projects
- repositories
- indexing_jobs
- conversations
- messages

Qdrant stores code embeddings and associated metadata, including repository identifiers, file paths, commit SHAs and source line ranges.

Redis handles response caching, rate limiting and JWT token blacklisting.

## Getting Started

### Prerequisites

- Docker
- Docker Compose
- Git
- Supported AI provider credentials

### Clone the repository

    git clone https://github.com/AartiBhati/CodeLens-AI.git
    cd CodeLens-AI

### Configure environment variables

    cp .env.example .env

Configure the database credentials, JWT secret, chat provider and embedding settings.

For Groq integration, configure:

- LLM_PROVIDER=huggingface
- HF_CHAT_BASE_URL=https://api.groq.com/openai/v1
- HF_CHAT_MODEL
- HF_CHAT_API_KEY

See .env.example for the available configuration options.

### Start the development environment

    docker compose up -d --build

### Apply database migrations

    docker compose exec backend alembic upgrade head

### Application endpoints

- Frontend: http://localhost:5173
- API documentation: http://localhost:8000/api/v1/docs
- Health check: http://localhost:8000/api/v1/health
- Readiness check: http://localhost:8000/api/v1/ready

## Testing

Run backend tests in an isolated Docker environment:

    docker compose -p codelens-test -f docker-compose.test.yml up --build --abort-on-container-exit --exit-code-from backend-test

Remove the isolated test environment:

    docker compose -p codelens-test -f docker-compose.test.yml down -v

### Frontend validation

    cd frontend
    npm ci --include=dev
    npm run lint
    npm run format:check
    npm run build
    npm audit --omit=dev

### Latest Validation Results

| Check | Result |
|---|---|
| Backend tests | 51 passed |
| Frontend linting | Passed |
| Frontend formatting | Passed |
| Production frontend build | Passed |
| Frontend production dependency audit | 0 known vulnerabilities at validation time |
| Production Docker images | Built successfully |
| Local production smoke test | Passed |

## Production Deployment

The production environment uses Nginx to serve the React application and reverse-proxy API requests, including SSE streaming.

### Build production images

    docker build -t aartibhati/codelens-backend:latest ./backend
    docker build -t aartibhati/codelens-worker:latest -f docker/worker.Dockerfile .
    docker build -t aartibhati/codelens-frontend:latest ./frontend

### Configure production environment

- Set ENV=production.
- Set DEBUG=false.
- Generate a strong JWT secret.
- Configure a strong PostgreSQL password.
- Configure AI provider credentials.
- Set DOCKERHUB_USERNAME and IMAGE_TAG.
- Restrict CORS to the deployed frontend origin.

For public repository access, leave the global GitHub token unset unless required.

### Start production services

    docker compose -f docker-compose.prod.yml up -d

### Apply database migrations

    docker compose -f docker-compose.prod.yml exec backend alembic upgrade head

### Verify container status

    docker compose -f docker-compose.prod.yml ps

Configure HTTPS and firewall restrictions before exposing the application publicly.

PostgreSQL, Redis, Kafka and Qdrant should remain accessible only through the internal Docker network.

## Jenkins CI/CD Pipeline

The Jenkins pipeline is configured with the following stages:

1. Source checkout
2. Backend dependency installation
3. Backend linting
4. Backend test infrastructure
5. Pytest execution
6. Frontend linting and formatting checks
7. Frontend production build
8. Docker image builds
9. Docker Hub image publishing
10. Production Compose validation

Cloud deployment is currently a separate manual step.

## Security

- JWT access and refresh tokens
- Password hashing using bcrypt
- Repository and conversation ownership validation
- Redis-backed token blacklisting
- API rate limiting
- Environment-based credential configuration
- Production configuration validation
- Source path traversal protection
- Git commit validation for exact source access
- Read-only repository volume for the backend
- Nginx security headers
- Internal production service networking

## Performance Optimizations

- Asynchronous repository indexing
- Repository-scoped vector search
- Lexical reranking
- Redis response caching
- Database connection pooling
- Database indexes
- Configurable retrieval limits
- Conversation history summarization
- Streaming AI responses
- Direct context retrieval for selected-line queries

## Project Structure

    CodeLens-AI/
    |-- backend/
    |   |-- alembic/
    |   |-- app/
    |   |   |-- api/
    |   |   |-- core/
    |   |   |-- db/
    |   |   |-- middleware/
    |   |   |-- models/
    |   |   |-- rag/
    |   |   |-- repositories/
    |   |   |-- schemas/
    |   |   |-- services/
    |   |   |-- tests/
    |   |   |-- utils/
    |   |   |-- workers/
    |   |-- Dockerfile
    |-- frontend/
    |   |-- src/
    |   |   |-- api/
    |   |   |-- components/
    |   |   |-- context/
    |   |   |-- pages/
    |   |-- Dockerfile
    |   |-- nginx.conf
    |-- docker/
    |-- docs/
    |-- docker-compose.yml
    |-- docker-compose.prod.yml
    |-- docker-compose.test.yml
    |-- docker-compose.ci.yml
    |-- Jenkinsfile
    |-- .env.example
    |-- README.md

## Current Limitations

- Repository updates require re-indexing.
- Exact source availability depends on the stored repository snapshot.
- Retrieved source locations may be approximate.
- AI response quality depends on retrieval quality and the configured model.
- LLM providers may impose request and token limits.

## Future Improvements

- Incremental indexing using GitHub webhooks
- GitHub OAuth and per-user repository access
- Team-based collaboration
- Advanced semantic reranking
- Automated cloud deployment
- Application monitoring and observability

## Documentation

See [System Design](docs/system-design.md) for additional architectural details.

## Author

Developed by Aarti Bhati.

GitHub: https://github.com/AartiBhati
