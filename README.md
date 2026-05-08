# PayMind: AI-Driven Payment Orchestration Platform

PayMind is a modern, autonomous payment orchestration platform that uses AI to analyze fraud risk, behavioral patterns, and budget constraints in real-time.

## Architecture Overview

- **Frontend**: Angular 17+ with a premium dark fintech aesthetic.
- **Backend**: Microservices-based architecture using Java Spring Boot.
- **AI Engine**: Python FastAPI with XGBoost and Isolation Forest models.
- **Infrastructure**: PostgreSQL (Main DB), Redis (Caching), Apache Kafka (Event Streaming).

---

## Quick Start (Docker Compose)

The easiest way to run the entire PayMind ecosystem is using Docker Compose.

```bash
# Clone the repository
git clone <repository-url>
cd PayMind

# Start all services
docker-compose up --build
```

Access the applications at:
- **Frontend**: [http://localhost:4200](http://localhost:4200)
- **Kafka UI**: [http://localhost:8090](http://localhost:8090)
- **AI Engine API**: [http://localhost:8000/docs](http://localhost:8000/docs)

---

## Manual Setup & Development

If you want to run services individually for development, follow these steps:

### 1. Infrastructure
You still need the core infrastructure running via Docker:
```bash
docker-compose up postgres redis kafka zookeeper -d
```

### 2. AI Engine (Python)
```bash
cd ai-engine
# Recommended: Create a virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

pip install -r requirements.txt
python main.py
```

### 3. Backend Microservices (Java/Maven)
Each service can be started independently. Ensure you use the correct syntax for your terminal:

**PowerShell (Windows):**
```powershell
# Example for Payment Orchestrator
cd backend/payment-orchestrator
.\mvnw.cmd spring-boot:run

# Repeat in new tabs for:
# - backend/decision-engine
# - backend/transaction-service
# - backend/user-budget-service
```

**Bash/Zsh (Linux/macOS):**
```bash
cd backend/payment-orchestrator
./mvnw spring-boot:run
```

### 4. Running with Docker (Recommended)
If you have Docker and Docker Compose installed, you can start the entire infrastructure (Database, Kafka, Redis, AI Engine, and all Backend services) with a single command:
```bash
docker-compose up -d
```

### 5. Frontend (Angular)
```bash
cd frontend
npm install
npm run start:open
```
> **Note**: The `npm start` command starts a persistent development server. Use a separate terminal tab to keep the server running.

The frontend will be available at `http://localhost:4200`.

### 🛡️ Storage & Maintenance
Docker can consume significant storage over time due to unused images and large logs. To keep your system lean:

1. **Clean up unused data**:
   ```bash
   docker system prune -a --volumes
   ```
   *This removes all stopped containers, unused networks, and dangling images.*

2. **Check storage usage**:
   ```bash
   docker system df
   ```

3. **Log Rotation**:
   The `docker-compose.yml` is pre-configured with log rotation (`max-size: 10m`). This ensures logs don't grow indefinitely.

---

## Project Structure

- `/ai-engine`: Machine Learning models and FastAPI inference server.
- `/backend`: Spring Boot microservices for payments, decisions, and users.
- `/frontend`: Angular source code and premium UI components.
- `/database`: SQL schema and initial seed data.
- `docker-compose.yml`: Full stack orchestration config.

## Testing

- **Backend**: Run `./mvnw test` in any backend service folder.
- **Frontend**: Run `npm test` in the frontend folder.
- **AI Engine**: Run `pytest` in the ai-engine folder.

---

**Developed by the PayMind Team.**
