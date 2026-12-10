"""Turn personal and historical curves into an age-aligned score."""

from math import ceil

from curve_engine import make_curve, view_range


PERSONAL_SCALE = [60, 62, 64, 67, 69, 72, 74, 76, 79]
HISTORY_SCALE = [67, 69, 72, 74, 76, 79, 81, 84]
CHORDS = [
    [48, 55, 62, 64], [45, 52, 60, 67], [41, 48, 55, 60], [43, 50, 60, 62],
    [48, 55, 62, 64], [45, 52, 60, 67], [43, 50, 60, 62], [48, 55, 60, 64],
]


def playback_range(history, profile, mode, include_future, focus="youth"):
    view = view_range(profile, focus)
    history_events = history["events"]
    history_start = history_events[0]["age"]
    history_end = history_events[len(history_events) - 1]["age"]
    if mode == "history":
        if focus == "full":
            return {"start": history_start, "end": history_end}
        end = min(view["end"], history_end)
        return {"start": min(view["start"], end), "end": end}

    events = profile["events"]
    current_age = profile["currentAge"]
    first_personal = events[0]["age"] if len(events) else current_age
    first = first_personal if mode == "personal" else min(history_start, first_personal)
    start = first if focus == "full" else view["start"]
    end = max(current_age, history_end) if include_future and mode != "personal" else current_age
    return {"start": min(start, end), "end": end}


def _chord_contains(chord, pitch):
    pitch_class = pitch % 12
    for note in chord:
        if note % 12 == pitch_class:
            return True
    return False


def _fits_shape(shape, first, middle, last):
    if shape == "rise":
        return first < middle and middle < last
    if shape == "fall":
        return first > middle and middle > last
    if shape == "peak":
        return first < middle and middle > last
    if shape == "dip":
        return first > middle and middle < last
    return first == last and abs(middle - first) <= 3


def _choose_phrase(track, shape, height, chord, previous=None):
    scale = PERSONAL_SCALE if track == "personal" else HISTORY_SCALE
    center = (62.5 if track == "personal" else 69.5) + 0.105 * height
    best = None
    best_cost = float("inf")
    for first in scale:
        if not _chord_contains(chord, first):
            continue
        leap = 0 if previous is None else max(0, abs(first - previous) - 3) * 0.75
        for middle in scale:
            first_step = abs(first - middle)
            if first_step > 5:
                continue
            for last in scale:
                last_step = abs(middle - last)
                if last_step > 5 or not _fits_shape(shape, first, middle, last):
                    continue
                distance = abs((first + middle + last) / 3 - center)
                resolution = 0 if _chord_contains(chord, last) else 2
                cost = distance + leap + resolution + 0.09 * (first_step + last_step)
                if cost < best_cost:
                    best = [first, middle, last]
                    best_cost = cost
    return best


def _phrase_shape(curve, start_age, end_age, events):
    sample = curve["sample"]
    start = sample(start_age)
    end = sample(end_age)
    center = (start + end) / 2

    # Recorded turns count even when they fall between two rhythmic onsets.
    turn = None
    prominence = 0
    for event in events:
        above = event["score"] - max(start, end)
        below = min(start, end) - event["score"]
        if max(above, below) > prominence:
            prominence = max(above, below)
            turn = event
    if turn is not None and prominence >= 4:
        shape = "peak" if turn["score"] > center else "dip"
        return {"shape": shape, "height": (center + turn["score"]) / 2, "turn": turn}

    span = end - start
    shape = "rise" if span >= 2 else "fall" if span <= -2 else "level"
    return {"shape": shape, "height": center, "turn": None}


def _phrase_rhythm(expression, closing=False):
    if expression == "repeat":
        return [[0.30, 0, 0.44], [0.92, 1, 0.44], [1.62, 0, 0.44], [2.28, 1, 0.62]]
    if expression == "rest":
        return [[0.30, 0, 0.60], [1.55, 1, 0.48], [2.16, 2, 1.04]]
    return [[0.30, 0, 0.60], [1.07, 1, 0.60], [1.85, 2, 1.35 if closing else 1.14]]


def _response_rhythm(expression):
    if expression == "rest":
        return [[3.65, 2, 0.33]]
    if expression == "repeat":
        return [[3.18, 0, 0.30], [3.56, 0, 0.34]]
    return [[3.25, 2, 0.63]]


def _beat_length(tempo):
    return 60 / max(40, min(120, tempo))


def _fresh_score(window, bars, beat):
    notes = []
    length = bars * 4 * beat
    span = window["end"] - window["start"]
    seconds_per_year = length / span if span > 1e-8 else length

    def age_at(time):
        return min(window["end"], window["start"] + time / seconds_per_year)

    def add(track, time, midi, beats, velocity, role="melody", age=None):
        notes.append({
            "track": track,
            "time": time,
            "age": age_at(time) if age is None else age,
            "midi": midi,
            "duration": beats * beat,
            "velocity": velocity,
            "role": role,
        })

    def harmony(time, chord, closing):
        add("harmony", time, chord[0] - 12, 3.7 if closing else 2.4, 0.32, "bass")
        for index in range(1, len(chord)):
            offset = index - 1
            add(
                "harmony", time + (0.4 + offset * 0.53) * beat, chord[index],
                2.75 if closing else 1.55, 0.19 - offset * 0.016, "harmony",
            )

    def finish():
        add("harmony", length, 48, 1.65, 0.24, "cadence")
        add("harmony", length + 0.04 * beat, 60, 1.5, 0.16, "cadence")
        notes.sort(key=lambda note: note["time"])
        melodic_notes = len([note for note in notes if note["role"] == "melody"])
        return {
            "start": window["start"],
            "end": window["end"],
            "bars": bars,
            "notes": notes,
            "secondsPerYear": seconds_per_year,
            "duration": length + 2.8,
            "melodicNotes": melodic_notes,
        }

    return {
        "age_at": age_at, "add": add, "harmony": harmony, "finish": finish,
        "seconds_per_year": seconds_per_year,
    }


def _short_passage(track, event, phrase, beat):
    chord = CHORDS[0]
    age = event["age"]
    score = _fresh_score({"start": age, "end": age}, 2, beat)
    pitches = _choose_phrase(track, phrase["shape"], phrase["height"], chord)
    score["harmony"](0, chord, False)
    expression = event.get("expression")
    for offset, index, duration in _phrase_rhythm(expression, True):
        velocity = 0.76 if expression == "accent" and index == 0 else 0.56
        score["add"](track, offset * beat, pitches[index], duration, velocity)
    score["harmony"](4 * beat, CHORDS[len(CHORDS) - 1], True)
    return score["finish"]()


def _history_anchors(history):
    anchors = history.get("anchors")
    return history["events"] if anchors is None else anchors


def compose_passage(history, profile, track, event, tempo=72):
    events = profile["events"] if track == "personal" else _history_anchors(history)
    curve = make_curve(events)
    age = event["age"]
    start = max(events[0]["age"], age - 1)
    end = min(events[len(events) - 1]["age"], age + 1)
    if start <= age and end >= age:
        interior = [point for point in events if point["age"] > start and point["age"] < end]
        phrase = _phrase_shape(curve, start, end, interior)
    else:
        phrase = {"shape": "level"}
    phrase["height"] = event["score"]
    return _short_passage(track, event, phrase, _beat_length(tempo))


def _bar_part(track, bar_start, bar_end, closing):
    events = track["events"]
    start = max(bar_start, events[0]["age"])
    end = min(bar_end, events[len(events) - 1]["age"])
    if start > end or (start == bar_end and not closing):
        return None
    inside = [
        event for event in events
        if start <= event["age"] <= end
        and (event["age"] < bar_end or (closing and event["age"] <= bar_end))
    ]
    if start == end and not len(inside):
        return None

    phrase = _phrase_shape(track["curve"], start, end, inside)
    turn = phrase["turn"]
    expression = turn.get("expression") if turn is not None else None
    if not expression or expression == "flow":
        midpoint = (start + end) / 2
        nearest_distance = float("inf")
        expression = "flow"
        for event in inside:
            mark = event.get("expression")
            distance = abs(event["age"] - midpoint)
            if mark and mark != "flow" and distance < nearest_distance:
                nearest_distance = distance
                expression = mark

    return {"track": track, "start": start, "end": end, "phrase": phrase, "expression": expression}


def _choose_response(track, target, chord, lead_pitch):
    scale = PERSONAL_SCALE if track == "personal" else HISTORY_SCALE
    chord_tones = [pitch for pitch in scale if _chord_contains(chord, pitch)]
    if lead_pitch is not None:
        spaced = [pitch for pitch in chord_tones if abs(pitch - lead_pitch) % 12 not in [0, 1, 2, 10, 11]]
        if len(spaced):
            chord_tones = spaced
    best = chord_tones[0]
    for pitch in chord_tones:
        if abs(pitch - target) < abs(best - target):
            best = pitch
    return best


def _compose_bar(active, lead, score, chord, start_age, time, beat, closing):
    lead_notes = []
    parts = [lead]
    for part in active:
        if part is not lead:
            parts.append(part)
    seconds_per_year = score["seconds_per_year"]
    for part in parts:
        track = part["track"]
        expression = part["expression"]
        phrase = part["phrase"]
        leads = part is lead
        pitches = _choose_phrase(track["name"], phrase["shape"], phrase["height"], chord, track["previous"])
        rhythm = _phrase_rhythm(expression, closing) if leads else _response_rhythm(expression)
        start = max(time, (part["start"] - start_age) * seconds_per_year)
        stop = min(time + 4 * beat, (part["end"] - start_age) * seconds_per_year)
        pace = min(1, max(0.30, (stop - start) / (4 * beat)))
        for offset, index, duration in rhythm:
            # A very narrow interval still has time for a brief grace phrase.
            note_time = start + offset * beat * pace
            note_age = max(part["start"], min(part["end"], score["age_at"](note_time)))
            length = duration * pace
            note_end = note_time + length * beat
            if leads:
                pitch = pitches[index]
                velocity = 0.76 if expression == "accent" and index == 0 else 0.55
                lead_notes.append({"time": note_time, "pitch": pitch, "end": note_end})
            else:
                lead_pitch = None
                for note in lead_notes:
                    if note["time"] < note_end and note["end"] > note_time:
                        lead_pitch = note["pitch"]
                        break
                pitch = _choose_response(track["name"], pitches[index], chord, lead_pitch)
                velocity = 0.32
            score["add"](track["name"], note_time, pitch, length, velocity, "melody", note_age)
            track["previous"] = pitch


def compose_score(history, profile, mode, include_future, tempo=72, focus="youth", imagined=None):
    if imagined is None:
        imagined = []
    extends_personal = mode != "history" and len(imagined) > 0
    personal_events = profile["events"]
    history_events = _history_anchors(history)
    timeline = profile
    if extends_personal:
        timeline = {"events": personal_events, "currentAge": imagined[len(imagined) - 1]["age"]}
    window = playback_range(history, timeline, mode, include_future, focus)
    beat = _beat_length(tempo)
    tracks = []
    if mode != "history" and len(personal_events):
        has_gap = extends_personal and profile["currentAge"] < imagined[0]["age"] and imagined[0].get("boundary")
        events = personal_events
        if extends_personal and not has_gap:
            # Concatenation keeps the original entries available as separate events.
            events = [event for group in [personal_events, imagined] for event in group]
        tracks.append({"name": "personal", "events": events})
        if has_gap:
            tracks.append({"name": "personal", "events": imagined})
    if mode != "personal":
        tracks.append({"name": "history", "events": history_events})

    visible = [event for event in personal_events if window["start"] <= event["age"] <= window["end"]]
    personal_only = mode == "personal" or (mode == "duet" and window["end"] < history_events[0]["age"])
    if not extends_personal and personal_only and len(personal_events) == 1 and len(visible):
        return compose_passage(history, profile, "personal", visible[0], tempo)
    if mode == "personal" and len(visible):
        # Let a short recording occupy a complete phrase.
        start = max(window["start"], personal_events[0]["age"])
        end = window["end"] if extends_personal else min(window["end"], personal_events[len(personal_events) - 1]["age"])
        if start == end:
            return compose_passage(history, profile, "personal", visible[0], tempo)
        window = {"start": start, "end": end}

    if extends_personal:
        bars = max(8, ceil((window["end"] - window["start"]) / 5))
    else:
        bars = 4 if personal_only and len(visible) <= 2 else 8

    score = _fresh_score(window, bars, beat)
    for track in tracks:
        track["curve"] = make_curve(track["events"])
        track["previous"] = None

    turn_led_last_bar = False
    for bar in range(bars):
        time = bar * 4 * beat
        closing = bar == bars - 1
        chord = CHORDS[len(CHORDS) - 1] if closing else CHORDS[bar % len(CHORDS)]
        score["harmony"](time, chord, closing)
        bar_start = score["age_at"](time)
        bar_end = score["age_at"](time + 4 * beat)
        active = []
        for track in tracks:
            part = _bar_part(track, bar_start, bar_end, closing)
            if part is not None:
                active.append(part)
        if not len(active):
            continue

        primary = active[(bar // 2) % len(active)]
        # Give an isolated entry or a sharp turn one full statement in a duet.
        compact = None
        turn = None
        for part in active:
            events = part["track"]["events"]
            if compact is None and part["start"] == events[0]["age"] and part["end"] == events[len(events) - 1]["age"]:
                compact = part
            if turn is None and not turn_led_last_bar and part["phrase"]["turn"] is not None:
                turn = part
        lead = compact if compact is not None else turn if turn is not None else primary
        turn_led_last_bar = lead is not primary and lead is turn
        _compose_bar(active, lead, score, chord, window["start"], time, beat, closing)
    return score["finish"]()
