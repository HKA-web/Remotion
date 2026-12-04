---
name: dossier-voice-sync
description: Voiceover handling for Documentary Videos studio videos - trimming pauses, word alignment with faster-whisper, sanity checks, and turning word times into timeline.json events.
---
# Voice sync rules
- Voice is the clock. Every element starts at the frame of its word: `frame = round(word.start * 30)`.
- Trim: `python 00-setup/tools/voice/trim.py in.mp3 outdir` keeps pauses < 0.2 s, shortens longer ones naturally. Always align the TRIMMED file.
- Align: `python 00-setup/tools/voice/align.py audio.wav script.txt words.json [--lang id|en]` (uses `faster-whisper`). Output `[{word,start,end}]`.
- Verify: silences (silencedetect) sit between sentences; last end ≈ duration - tail. Check any misrecognized proper nouns against `script.txt`.
- Typewriter labels start ON the word (or 0.1 s after); typing speed `cps` chosen so the label finishes before the next beat.
- Glides start 0.3-0.5 s before the word that needs the new place, and land on the word.
- Nothing new appears in the last 0.9 s before the camera leaves a spot.
- Without pocketsphinx (install failed): estimate word times by distributing each sentence's words across the speech
  segments between silences (proportional to character count). Tell the viewer sync is approximate.
