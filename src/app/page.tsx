"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { open } from "@tauri-apps/plugin-dialog";
import VideoController from "@/components/VideoController";
import MenuBar from "@/components/MenuBar";

export default function Home() {
  const [lastInteraction, setLastInteraction] = useState(Date.now());
  const [progress, setProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [filePath, setFilePath] = useState<string>("");

  const videoRef = useRef<HTMLVideoElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const sourceBufferRef = useRef<SourceBuffer | null>(null);
  const mediaSourceRef = useRef<MediaSource | null>(null);

  const base_path = "http://localhost:24584/video"

  // Hide controls after inactivity
  useEffect(() => {
    const interval = setInterval(() => {
      if (Date.now() - lastInteraction > 3000 && isPlaying) {
        setShowControls(false);
      }
    }, 500);
    return () => clearInterval(interval);
  }, [lastInteraction, isPlaying]);



  useEffect(() => {
    console.log(filePath);
  }, [filePath])





  const handleProgress = () => {
    const video = videoRef.current;
    if (!video || !isFinite(video.duration) || video.duration <= 0) return;
    setProgress((video.currentTime / video.duration) * 100);
  };

  // Pick a file, convert to faststart once, then stream that file
  const selectFile = async () => {
    const selected = await open({
      multiple: false,
      filters: [{ name: "Videos", extensions: ["mp4"] }],
    });

    if (typeof selected === "string") {
      const video = videoRef.current;
      if (video) {
        video.pause();
        video.removeAttribute("src");
        video.load();
        setIsPlaying(false);
        setProgress(0);

        video.src = base_path + selected;
        video.load();
        video.play();
        setIsPlaying(true);
      }
    }
  };




  const resetControlsTimer = useCallback(() => {
    setLastInteraction(Date.now());
    setShowControls(true);
  }, []);

  const handleDoubleTap = useCallback((side: "left" | "right") => {
    if (!videoRef.current) return;
    if (side === "left") videoRef.current.currentTime = Math.max(0, videoRef.current.currentTime - 10);
    if (side === "right") videoRef.current.currentTime += 10;
    resetControlsTimer();
  }, []);

  return (
    <main
      ref={wrapperRef}
      className="min-h-screen flex items-center justify-center bg-gray-900"
      onMouseMove={resetControlsTimer}
      onTouchStart={resetControlsTimer}
    >
      <MenuBar showControls={showControls} selectFile={selectFile} />

      <div
        className="relative mx-auto bg-black overflow-hidden rounded-xl shadow-lg 
                   max-h-screen max-w-full flex items-center justify-center"
      >
        <video
          ref={videoRef}
          className="w-screen h-screen object-contain select-none"
          onTimeUpdate={handleProgress}
          onEnded={() => setIsPlaying(false)}
          playsInline
          autoPlay
          controls={false}
        />


      </div>

      {/* Double Tap Zones */}
      <div
        className="absolute left-0 top-0 h-full w-1/2"
        onDoubleClick={() => handleDoubleTap("left")}
      />
      <div
        className="absolute right-0 top-0 h-full w-1/2"
        onDoubleClick={() => handleDoubleTap("right")}
      />

      <VideoController
        videoRef={videoRef}
        isPlaying={isPlaying}
        setIsPlaying={setIsPlaying}
        resetControlsTimer={resetControlsTimer}
        progress={progress}
        setProgress={setProgress}
        wrapperRef={wrapperRef}
        showControls={showControls}
        handleDoubleTap={handleDoubleTap}
      />
    </main>
  );
}
