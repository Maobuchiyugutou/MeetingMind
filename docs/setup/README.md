# Setup guide

This guide covers a full local installation of MeetingMind.

## Prerequisites

- Python 3.9 or newer
- Node.js 16 or newer
- FFmpeg (required for audio conversion)
- Docker and Docker Compose (optional)

## Backend

1. Enter the backend directory:

   ```bash
   cd backend
   ```

2. Create and activate a virtual environment:

   ```bash
   python -m venv venv
   source venv/bin/activate        # Windows: venv\Scripts\activate
   ```

3. Install dependencies:

   ```bash
   pip install -r requirements.txt
   ```

4. Create your environment file:

   ```bash
   cp .env.example .env
   ```

5. Add at least one AI provider key to `.env`. The defaults use OpenAI:

   ```env
   OPENAI_API_KEY=sk-your-key-here
   ```

6. Start the API:

   ```bash
   uvicorn app.main:app --reload
   ```

The API is available at <http://localhost:8000> and the interactive docs at <http://localhost:8000/docs>.

## Frontend

1. Enter the frontend directory:

   ```bash
   cd frontend
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

The frontend is available at <http://localhost:3000>.

## Docker

1. Create the backend environment file:

   ```bash
   cp backend/.env.example backend/.env
   ```

2. Edit `backend/.env` with your keys.

3. Build and run:

   ```bash
   docker compose up --build
   ```

Docker Compose starts the backend on port 8000 and the frontend on port 3000.

## API keys

### OpenAI

1. Sign up at <https://platform.openai.com>.
2. Create an API key.
3. Add `OPENAI_API_KEY=...` to `backend/.env`.

### AWS Bedrock

See the [AWS Bedrock guide](aws-bedrock.md).

### AssemblyAI and Deepgram (optional, not yet wired)

The repository includes AssemblyAI and Deepgram client modules, but the current
streaming pipeline transcribes locally with faster-whisper. Provider routing is
on the roadmap. You can leave these variables unset for now.

### Local Whisper

No key is required. Set:

```env
TRANSCRIPTION_PROVIDER=whisper
LOCAL_WHISPER_MODEL=medium.en
WHISPER_DEVICE=cpu
```

The first run downloads the model, so allow extra time and disk space.

### Microsoft Graph (Outlook and Teams)

1. Go to <https://portal.azure.com>.
2. Register a new application under **Microsoft Entra ID → App registrations**.
3. Add Microsoft Graph delegated permissions:
   - `User.Read`
   - `Mail.Read`, `Mail.ReadWrite`
   - `Chat.Read`, `Chat.ReadWrite`
   - `ChannelMessage.Read.All` (may require admin consent)
4. Create a client secret.
5. Add the values to `backend/.env`:

   ```env
   MICROSOFT_CLIENT_ID=your_client_id
   MICROSOFT_CLIENT_SECRET=your_client_secret
   MICROSOFT_TENANT_ID=your_tenant_id
   MICROSOFT_REDIRECT_URI=http://localhost:8000/api/auth/microsoft/callback
   FRONTEND_URL=http://localhost:3000
   ```

For local testing without an Azure app, see [Microsoft authentication](microsoft-auth.md).

## Audio capture

System audio capture needs a virtual audio device on macOS and Linux. Windows can use WASAPI loopback. See [audio setup](audio.md).

## Testing the installation

```bash
curl http://localhost:8000/health
```

Then open the frontend and start a transcription session.

## Troubleshooting

### Audio capture

- Confirm microphone permissions
- Verify PyAudio: `python -c "import pyaudio; print(pyaudio.__version__)"`
- See [audio setup](audio.md)

### Transcription

- Check the configured provider and key
- Allow time for the local Whisper model to download
- Confirm FFmpeg is installed

### Database

- SQLite database files are created automatically
- Delete the database file to reset local data
- For production, point `DATABASE_URL` at PostgreSQL

### CORS

- Ensure `ALLOWED_ORIGINS` includes your frontend URL
- Restart the backend after changing environment variables

### Microsoft Graph

- Confirm permissions are consented, not just added
- Graph Explorer tokens expire after about one hour
- See [Microsoft Teams troubleshooting](../troubleshooting/microsoft-teams.md)

## Production notes

1. Use PostgreSQL instead of SQLite.
2. Serve the frontend over HTTPS.
3. Set `ALLOWED_ORIGINS` to your real frontend origin.
4. Use a secrets manager instead of a committed `.env` file.
5. Run the API behind a reverse proxy and set up logging and monitoring.
