import asyncio
import os
import subprocess
import edge_tts

# Video filename (rename your downloaded video to this or update the path)
WHATSAPP_VIDEO = "WhatsApp Video 2026-11-30 at 21.40.21.mp4"
INPUT_VIDEO = WHATSAPP_VIDEO if os.path.exists(WHATSAPP_VIDEO) else "janvoice_demo_3min.mp4"
OUTPUT_VIDEO = "JanVoice_Final_Voiceover.mp4"

# Voice options: "en-IN-PrabhatNeural" (Male) or "en-IN-NeerjaNeural" (Female)
VOICE = "en-IN-PrabhatNeural"
RATE = "+18%"       # 25% faster than the previous -6% pace (0.94 x 1.25 = 1.18)
LEAD_IN = 0.3       # silence before each segment starts speaking (seconds)
TAIL_GAP = 0.6      # breathing pause after each segment (seconds)
MAX_TEMPO = 1.06    # tiny, inaudible speed-up allowed only if a line runs a hair long

# Script trimmed so every line fits its scene at a natural pace -> total stays 3:00
SEGMENTS = [
    (0.0, 15.0, "This is JanVoice. When a road, pipeline or drain is finished, our AI calls nearby residents in Hindi, English or Telugu to ask if it works."),
    (15.0, 42.0, "This is the officials' dashboard. It shows citizens contacted, survey completion rate, overall satisfaction and open complaints, all computed live from the database. Projects scoring under three out of five, like the Patna storm drain and the Gorakhpur road, are flagged in red for urgent inspection."),
    (42.0, 65.0, "The Projects page lists every completed work with its score and open complaints. Officials can filter by roads, water, drainage or sanitation, and by state, such as Telangana, Uttar Pradesh and Bihar."),
    (65.0, 90.0, "Opening the Patna storm drain shows what residents actually said. Top complaints are grouped by type, like waterlogging and poor quality, and every answer is listed with its transcript, sentiment and score."),
    (90.0, 108.0, "Now the call simulator. We choose Hindi and start the call. Residents see the department, a verified tick, a clear AI notice, and a warning: we never ask for OTPs or money."),
    (108.0, 140.0, "The AI introduces itself and asks permission. Saying no or stop ends the call right away. Each question is spoken aloud, and residents can speak, type, or tap a quick reply. When an answer is negative, the AI asks one follow-up, saves every answer instantly, and ends with a short summary."),
    (140.0, 165.0, "On the Feedback page, officials see every complaint with its project and category. One click on Mark as Resolved updates the database instantly and records the resolution time."),
    (165.0, 180.0, "The Impact page tracks ten live metrics, including answer rate, drop-off by question, fairness across languages, and satisfaction before and after fixes."),
]


def get_duration(file_path):
    cmd = ["ffprobe", "-v", "error", "-show_entries", "format=duration",
           "-of", "default=noprint_wrappers=1:nokey=1", file_path]
    return float(subprocess.check_output(cmd).decode().strip())


async def main():
    os.makedirs("temp_vo", exist_ok=True)
    video_dur = get_duration(INPUT_VIDEO)
    print(f"Input video: {INPUT_VIDEO} ({video_dur:.1f}s)")

    inputs = ["-i", INPUT_VIDEO]
    filters = []
    concat_labels = []
    total = 0.0

    for idx, (start, end, text) in enumerate(SEGMENTS):
        end = min(end, video_dur)
        mp3 = f"temp_vo/seg_{idx}.mp3"
        await edge_tts.Communicate(text, VOICE, rate=RATE).save(mp3)
        speech = get_duration(mp3)

        slot = end - start
        budget = slot - LEAD_IN - TAIL_GAP
        tempo = 1.0
        if speech > budget:
            tempo = min(speech / budget, MAX_TEMPO)
        spoken = speech / tempo

        # Only if a line still doesn't fit, slow that scene slightly (never overlap)
        target = max(slot, LEAD_IN + spoken + TAIL_GAP)
        stretch = target / slot
        total += target
        note = "" if stretch == 1.0 else f"  <-- over by {target - slot:.1f}s"
        print(f"Segment {idx + 1}: speech {spoken:5.1f}s / budget {budget:4.1f}s (tempo {tempo:.2f}){note}")

        inputs.extend(["-i", mp3])
        lead_ms = int(LEAD_IN * 1000)
        filters.append(
            f"[0:v]trim=start={start}:end={end},setpts=(PTS-STARTPTS)*{stretch:.4f},fps=30[v{idx}]"
        )
        filters.append(
            f"[{idx + 1}:a]aresample=48000,atempo={tempo:.4f},adelay={lead_ms}|{lead_ms},"
            f"apad,atrim=0:{target:.3f},asetpts=PTS-STARTPTS[a{idx}]"
        )
        concat_labels.append(f"[v{idx}][a{idx}]")

    filters.append(f"{''.join(concat_labels)}concat=n={len(SEGMENTS)}:v=1:a=1[vout][aout]")

    cmd = [
        "ffmpeg", "-y", "-loglevel", "error", "-stats",
        *inputs,
        "-filter_complex", ";".join(filters),
        "-map", "[vout]", "-map", "[aout]",
        "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "160k", "-ar", "48000",
        "-movflags", "+faststart",
        OUTPUT_VIDEO
    ]
    print(f"Rendering final video ({int(total // 60)}m {total % 60:.1f}s)...")
    subprocess.run(cmd, check=True)
    print(f"Done! Saved as {OUTPUT_VIDEO}")


if __name__ == "__main__":
    asyncio.run(main())
