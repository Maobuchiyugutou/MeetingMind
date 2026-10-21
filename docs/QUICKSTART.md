# Quick start

Get MeetingMind running locally in about five minutes.

## Prerequisites

- Python 3.9+
- Node.js 16+
- FFmpeg
- Docker and Docker Compose (optional)

## Option 1: Docker (recommended)

```bash
git clone https://github.com/Tuhin-SnapD/MeetingMind.git
cd MeetingMind

cp backend/.env.example backend/.env
# Add at least OPENAI_API_KEY to backend/.env

docker compose up --build
```

Open:

- Frontend: <http://localhost:3000>
- API: <http://localhost:8000>
- API docs: <http://localhost:8000/docs>

## Option 2: Local development

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env            # add your keys
uvicorn app.main:app --reload
```

The API runs at <http://localhost:8000>.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The app runs at <http://localhost:3000>. Vite proxies `/api` to the backend.

## First steps

1. Open <http://localhost:8000/docs> and confirm the API responds.
2. Go to **Transcription**, enter a title, and start a session.
   Audio capture may require a virtual audio device; see [audio setup](setup/audio.md).
3. After recording, generate minutes, FAQs, and a follow-up email.
4. Optionally connect Microsoft 365 to read email and Teams. See [Microsoft authentication](setup/microsoft-auth.md).

## Minimal configuration

```env
OPENAI_API_KEY=sk-your-key-here
```

Optional but recommended:

- `TRANSCRIPTION_PROVIDER=whisper` keeps transcription fully local (the current default pipeline)
- `MICROSOFT_CLIENT_ID` and `MICROSOFT_CLIENT_SECRET` for Outlook and Teams

## Troubleshooting

**Backend will not start**

- Check the Python version: `python --version`
- Confirm port 8000 is free
- Confirm `backend/.env` exists
- Read the backend log output

**Frontend will not start**

- Check the Node version: `node --version`
- Remove `node_modules` and run `npm install` again
- Confirm port 3000 is free

**Transcription is empty**

- Confirm FFmpeg is installed: `ffmpeg -version`
- Check microphone and system audio permissions
- Try a different local Whisper model
- On macOS, see [audio setup](setup/audio.md)

**AI requests fail**

- Verify the provider key and account credits
- Check the provider and model names in `backend/.env`
- Inspect backend logs for the provider error

## Next steps

- [Setup guide](setup/README.md)
- [Architecture](ARCHITECTURE.md)
- [Roadmap](ROADMAP.md)
- [Project README](../README.md)
