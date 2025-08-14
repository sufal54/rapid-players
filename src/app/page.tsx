"use client"
import { useCallback, useEffect, useRef, useState } from "react";
import { open } from "@tauri-apps/plugin-dialog";
import VideoController from "@/components/VideoController";
import MenuBar from "@/components/MenuBar";

export default function Home() {

  const [lastInteraction, setLastInteraction] = useState(Date.now());
  const [progress, setProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [filePath, setFilePath] = useState<string>("a.mp4");
  const videoRef = useRef<HTMLVideoElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      if (Date.now() - lastInteraction > 3000 && isPlaying) {
        setShowControls(false);
      }
    }, 500);
    return () => clearInterval(interval);
  }, [lastInteraction, isPlaying]);

  const handleProgress = () => {
    if (!videoRef.current) return;
    const percent = (videoRef.current.currentTime / videoRef.current.duration) * 100;
    setProgress(percent);
  };

  // Select file useing tauri api
  const selectFile = async () => {

    const selected = await open({
      multiple: false,
      filters: [
        { name: "Videos", extensions: ["mp4", "mkv", "avi"] },
        { name: "All Files", extensions: ["*"] }
      ],
    });

    if (typeof selected === "string") {
      setFilePath(selected);
    }
  };



  // Reset inactive Timer and conroler showing
  const resetControlsTimer = useCallback(() => {
    setLastInteraction(Date.now());
    setShowControls(true);
  }, []);


  // DoubleTab to skip 10 sec left right
  const handleDoubleTap = useCallback((side: "left" | "right") => {
    if (!videoRef.current) return;
    if (side === "left") videoRef.current.currentTime -= 10;
    if (side === "right") videoRef.current.currentTime += 10;
    resetControlsTimer();
  }, []);

  return (
    <main ref={wrapperRef} className="min-h-screen flex items-center justify-center bg-gray-900"
      onMouseMove={resetControlsTimer}
      onTouchStart={resetControlsTimer}
    >

      <MenuBar showControls={showControls} selectFile={selectFile} />


      <div
        className="relative mx-auto bg-black overflow-hidden rounded-xl shadow-lg 
             max-h-screen max-w-3xl flex items-center justify-center"

      >
        <video
          ref={videoRef}
          className="max-h-full max-w-full object-contain select-none"
          src={`${filePath ?? ""}`}
          onTimeUpdate={handleProgress}
          onEnded={() => setIsPlaying(false)}
          playsInline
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

      {/* Video controller */}
      <VideoController videoRef={videoRef} isPlaying={isPlaying} setIsPlaying={setIsPlaying} resetControlsTimer={resetControlsTimer} progress={progress} setProgress={setProgress} wrapperRef={wrapperRef} showControls={showControls} handleDoubleTap={handleDoubleTap} />
    </main>
  );
}
