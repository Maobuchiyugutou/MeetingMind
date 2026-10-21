# Audio setup

MeetingMind can capture audio from a microphone or from system audio (the sound your computer plays). System audio is what you usually want for meetings, because it captures every participant without echo.

Audio capture is optional if you use a cloud transcription provider that receives audio directly from the browser, but local Whisper and the desktop capture path need a working input device.

## Install the audio dependencies

PyAudio is listed in `backend/requirements.txt`.

### macOS

```bash
brew install portaudio
cd backend
source venv/bin/activate
pip install pyaudio
```

### Linux

```bash
# Ubuntu / Debian
sudo apt-get install portaudio19-dev ffmpeg

# Fedora / RHEL
sudo dnf install portaudio-devel ffmpeg
```

### Windows

Prebuilt PyAudio wheels are available. If installation fails, install the Microsoft C++ Build Tools. FFmpeg must be on `PATH`.

## System audio on macOS

### BlackHole (free, recommended)

1. Install BlackHole:

   ```bash
   brew install blackhole-2ch
   ```

   Or download it from <https://github.com/ExistentialAudio/BlackHole>.

2. Open **Audio MIDI Setup** (Applications → Utilities).
3. Create a **Multi-Output Device** that includes your speakers or headphones and **BlackHole 2ch**.
4. Set the Multi-Output Device as the system output.
5. Select **BlackHole 2ch** as MeetingMind's input device.

### Other options

- **Soundflower** is an older free driver and may not work on recent macOS versions.
- **Loopback** and **Audio Hijack** are commercial alternatives with more routing options.

## System audio on Windows

Use WASAPI loopback. PyAudio normally detects it automatically; look for a device name containing "loopback" or "stereo mix" in the backend logs.

## System audio on Linux

Use a PulseAudio or PipeWire loopback device, or create a virtual sink:

```bash
pactl load-module module-null-sink sink_name=meetingmind
pactl load-module module-loopback source=meetingmind.monitor
```

Then select the monitor source as the input device.

## Select a device manually

List the available input devices:

```bash
python - <<'PY'
import pyaudio
p = pyaudio.PyAudio()
for i in range(p.get_device_count()):
    info = p.get_device_info_by_index(i)
    if info["maxInputChannels"] > 0:
        print(i, info["name"])
p.terminate()
PY
```

Set the device by index or partial name:

```env
AUDIO_DEVICE=2
# or
AUDIO_DEVICE=BlackHole
```

## Fall back to the microphone

If no system audio device is available, MeetingMind can use the default microphone:

```env
AUDIO_ALLOW_FALLBACK=true
```

This captures only the microphone, not the other participants.

## Choosing a capture method

```env
AUDIO_CAPTURE_METHOD=pyaudio
# or
AUDIO_CAPTURE_METHOD=ffmpeg
```

PyAudio is the default for real-time capture. FFmpeg can be used as an alternative, but it requires an explicit device.

## Verify the installation

```bash
cd backend
source venv/bin/activate
python -c "import pyaudio; print('PyAudio', pyaudio.__version__)"
ffmpeg -version
```

## Troubleshooting

### No audio is captured

1. Confirm the input device is correct.
2. Check operating-system microphone permissions for your terminal or IDE.
3. Play audio and inspect the device levels in the system sound settings.
4. Try `AUDIO_ALLOW_FALLBACK=true` with a microphone to isolate the problem.
5. Check the backend logs for the selected device and sample rate.

### PyAudio installation fails on macOS

```bash
brew install portaudio
pip install --global-option="build_ext" \
  --global-option="-I/opt/homebrew/include" \
  --global-option="-L/opt/homebrew/lib" pyaudio
```

### Audio is distorted or choppy

- Lower the sample rate or buffer size in your audio device settings.
- Close other applications that hold the same device.
- Prefer a wired connection for Bluetooth headsets; Bluetooth hands-free profiles often reduce quality.
