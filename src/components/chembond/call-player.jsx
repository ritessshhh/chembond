"use client";

import * as React from "react";
import { gsap } from "./animation";
import {
  formatTime,
  splitLines,
  splitWords,
  activeTranscriptLine,
  interpolateMood,
  sentimentPath,
  moodLabel,
  formatNumber,
} from "./utils";
import { useIsomorphicLayoutEffect } from "./hooks";
import { Icon, Landscape, Avatar } from "./primitives";
import callAudio from "./data/call-audio.json";
export function CallPlayer({
  kicker,
  title,
  text,
  data,
  image,
  tones,
  reduced,
  brand,
}) {
  const { marks, duration } = callAudio,
    [time, setTime] = React.useState(0),
    [playing, setPlaying] = React.useState(false),
    [muted, setMuted] = React.useState(false),
    [audioError, setAudioError] = React.useState(""),
    audioRef = React.useRef(null),
    playerRef = React.useRef(null),
    waveformRef = React.useRef(null),
    transcriptRef = React.useRef(null),
    timeRef = React.useRef(0),
    activeLine = activeTranscriptLine(marks, time),
    barCount = 54;
  const updateWaveform = React.useCallback(
    (p) => {
      const N = waveformRef.current;
      if (!N) return;
      const P = activeTranscriptLine(marks, p),
        U = P >= 0 && p < marks[P].end;
      N.dataset.who = U ? data.lines[P].who : "";
      const O = N.children;
      for (let W = 0; W < O.length; W++) {
        const M = Math.sin((W / (O.length - 1)) * Math.PI) * 0.7 + 0.3,
          X = U
            ? Math.abs(
                Math.sin(W * 0.73 + p * 9.1) * Math.sin(W * 0.21 + p * 4.7),
              ) *
                M *
                0.92 +
              0.08
            : 0.06 + 0.03 * Math.sin(W + p * 2);
        O[W].style.transform = "scaleY(" + X.toFixed(3) + ")";
      }
    },
    [marks, data],
  );
  const syncTime = React.useCallback(() => {
    const current = Math.min(audioRef.current?.currentTime ?? 0, duration);
    timeRef.current = current;
    setTime(current);
    if (!reduced) updateWaveform(current);
  }, [duration, reduced, updateWaveform]);

  // The audio clock drives every visual, including after a seek or buffering.
  React.useEffect(() => {
    if (!playing) return;
    let frame;
    let lastUpdate = -1;
    const tick = () => {
      const current = audioRef.current?.currentTime ?? 0;
      if (!reduced) updateWaveform(current);
      if (Math.floor(current * 24) !== lastUpdate) {
        lastUpdate = Math.floor(current * 24);
        timeRef.current = current;
        setTime(Math.min(current, duration));
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, reduced, duration, updateWaveform]);

  React.useEffect(() => {
    const audio = audioRef.current;
    // Observe the controls themselves, not the taller landscape/site-file wrapper.
    const observer = new IntersectionObserver((entries) => {
      if (!entries[entries.length - 1]?.isIntersecting) audio?.pause();
    });
    if (playerRef.current) observer.observe(playerRef.current);
    const pauseWhenHidden = () => {
      if (document.hidden) audio?.pause();
    };
    document.addEventListener("visibilitychange", pauseWhenHidden);
    return () => {
      audio?.pause();
      observer.disconnect();
      document.removeEventListener("visibilitychange", pauseWhenHidden);
    };
  }, []);

  useIsomorphicLayoutEffect(() => {
    const track = transcriptRef.current;
    if (!track) return;
    const line = track.children[Math.max(0, activeLine)];
    const offset = line ? Math.max(0, line.offsetTop - 26) : 0;
    const animation = reduced
      ? gsap.set(track, { y: -offset })
      : gsap.to(track, { y: -offset, duration: 0.7, ease: "expo.out" });
    return () => animation.kill();
  }, [activeLine, reduced]);

  React.useEffect(() => updateWaveform(timeRef.current), [updateWaveform]);

  const seek = (value) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = Math.max(0, Math.min(value, duration));
    syncTime();
  };

  const togglePlayback = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!audio.paused) {
      audio.pause();
      return;
    }
    setAudioError("");
    if (audio.error) audio.load();
    if (audio.ended || audio.currentTime >= duration - 0.01) seek(0);
    try {
      await audio.play();
    } catch (error) {
      if (error.name !== "AbortError") {
        setAudioError("The audio couldn’t play. Press play to try again.");
      }
    }
  };

  const memories = (data.memory || []).concat(
      data.lines
        .slice(0, activeLine + 1)
        .filter((p) => p.memory)
        .map((p) => p.memory),
    ),
    initialMemoryCount = (data.memory || []).length,
    mood = interpolateMood(data.lines, marks, time),
    // With a reading (e.g. drum TDS) the graph tracks the plant: better mood → lower reading.
    graphLines = React.useMemo(
      () => (data.reading ? data.lines.map((l) => ({ ...l, mood: -l.mood })) : data.lines),
      [data],
    ),
    moodCurve = sentimentPath(graphLines, marks, duration, time, 238, 64),
    moodValue = data.reading
      ? formatNumber(Math.round((data.reading.base - mood * data.reading.span) / 10) * 10, 0) +
        " " +
        data.reading.unit
      : (mood > 0 ? "+" : "") + mood.toFixed(2),
    finished = time >= duration - 0.01,
    titleLines = splitLines(title);
  return (
    <section className="cnl-call" data-sec="demo">
      <div className="cnl-sec-head">
        {kicker ? (
          <p className="cnl-kicker" data-reveal="">
            {kicker}
          </p>
        ) : null}
        <h2 className="cnl-h2" data-reveal="">
          {titleLines.map((p, N) => (
            <span key={N}>{p}</span>
          ))}
        </h2>
        {text ? (
          <p className="cnl-sec-text" data-reveal="">
            {text}
          </p>
        ) : null}
      </div>
      <Landscape className="cnl-call-vista" src={image} tones={tones}>
        <div className="cnl-call-in">
          <div
            ref={playerRef}
            className="cnl-player"
            role="group"
            aria-label={"Call with " + data.caller}
          >
            <audio
              ref={audioRef}
              src={callAudio.src}
              preload="metadata"
              muted={muted}
              onPlay={() => setPlaying(true)}
              onPause={() => {
                setPlaying(false);
                syncTime();
              }}
              onTimeUpdate={syncTime}
              onSeeked={syncTime}
              onEnded={() => {
                setPlaying(false);
                setTime(duration);
              }}
              onError={() => {
                setPlaying(false);
                setAudioError("The audio couldn’t load. Press play to try again.");
              }}
            />
            <div className="cnl-player-head">
              <Avatar name={data.caller} />
              <div className="cnl-player-who">
                <b>{data.caller}</b>
                <span>
                  {data.topic}
                  {" · with "}
                  {brand}
                </span>
              </div>
              <span className={"cnl-clock" + (playing ? " is-live" : "")}>
                {formatTime(time)}
              </span>
              <button
                className="cnl-icon-btn"
                aria-pressed={muted}
                aria-label={muted ? "Unmute voices" : "Mute voices"}
                onClick={() => setMuted((value) => !value)}
              >
                <Icon name={muted ? "mute" : "sound"} size={16} />
              </button>
            </div>
            <div className="cnl-wave" ref={waveformRef} aria-hidden="true">
              {Array.from(
                {
                  length: barCount,
                },
                (p, N) => (
                  <i key={N} />
                ),
              )}
            </div>
            <div className="cnl-tx" aria-live="polite">
              <div className="cnl-tx-track" ref={transcriptRef}>
                {data.lines.map((p, N) => {
                  const U = marks[N].words.filter((word) => time >= word.start).length;
                  return (
                    <div
                      key={N}
                      className={
                        "cnl-tx-line" +
                        (N < activeLine
                          ? " is-past"
                          : N > activeLine
                            ? " is-next"
                            : "")
                      }
                      data-who={p.who}
                    >
                      <small>
                        {p.who === "agent" ? brand : data.caller.split(" ")[0]}
                      </small>
                      <p>
                        {splitWords(p.text).map((O, W) => (
                          <React.Fragment key={W}>
                            <span className={W < U ? "is-lit" : ""}>
                              {O}
                            </span>{" "}
                          </React.Fragment>
                        ))}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="cnl-controls">
              <button
                className="cnl-play"
                aria-label={
                  playing
                    ? "Pause call"
                    : finished
                      ? "Replay call"
                      : "Play call"
                }
                onClick={togglePlayback}
              >
                <Icon
                  name={playing ? "pause" : finished ? "restart" : "play"}
                  size={15}
                  stroke={finished && !playing ? 2.2 : 1.7}
                />
              </button>
              <input
                className="cnl-scrub"
                type="range"
                min={0}
                max={duration}
                step={0.01}
                value={time}
                aria-label="Seek"
                aria-valuetext={`${formatTime(time)} of ${formatTime(duration)}`}
                onChange={(p) => seek(Number(p.target.value))}
              />
              <span className="cnl-time">
                {formatTime(time)}
                {" / "}
                {formatTime(duration)}
              </span>
            </div>
            {audioError ? (
              <p className="cnl-audio-error" role="alert">{audioError}</p>
            ) : null}
            {finished && data.outcome ? (
              <p className="cnl-outcome" role="status">
                <Icon name="check" size={14} stroke={2.2} />
                {data.outcome}
              </p>
            ) : null}
          </div>
          <aside className="cnl-mem" aria-label="What the engineer knows">
            <h4>{data.memoryTitle || "Memory"}</h4>
            <ul className="cnl-mem-list">
              {memories.map((p, N) => (
                <li key={p} className={N >= initialMemoryCount ? "is-new" : ""}>
                  <Icon
                    name={N >= initialMemoryCount ? "memory" : "user"}
                    size={13}
                  />
                  {p}
                </li>
              ))}
            </ul>
            <h4>{data.moodTitle || "Sentiment"}</h4>
            <div className="cnl-mood">
              <b>{moodLabel(mood, data.moodLabels)}</b>
              <span>{moodValue}</span>
            </div>
            <svg
              className="cnl-spark"
              width="238"
              height="64"
              viewBox="0 0 238 64"
              aria-hidden="true"
            >
              <line
                x1="0"
                y1="32"
                x2="238"
                y2="32"
                stroke="currentColor"
                strokeOpacity="0.15"
                strokeDasharray="2 4"
              />
              <path
                d={moodCurve.d}
                fill="none"
                stroke="var(--cnl-agent)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle
                cx={moodCurve.x}
                cy={moodCurve.y}
                r="4"
                fill="var(--cnl-card)"
                stroke="var(--cnl-agent)"
                strokeWidth="2"
              />
            </svg>
          </aside>
        </div>
      </Landscape>
    </section>
  );
}
