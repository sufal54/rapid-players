"use clent";

import { AnimatePresence, motion } from "framer-motion";
import { Play, Pause, Volume2, VolumeX, Maximize, RotateCcw, RotateCw } from "lucide-react";
import { memo, useState } from "react";


type VideoControllerProps = {
    videoRef: React.RefObject<HTMLVideoElement | null>;
    isPlaying: boolean;
    setIsPlaying: (playing: boolean) => void;
    resetControlsTimer: () => void;
    progress: number;
    setProgress: (p: number) => void;
    wrapperRef: React.RefObject<HTMLDivElement | null>;
    showControls: boolean;
    handleDoubleTap: (side: "left" | "right") => void;
}


const VideoController = ({
    videoRef, isPlaying, setIsPlaying, resetControlsTimer, progress, setProgress, wrapperRef, handleDoubleTap, showControls
}: VideoControllerProps) => {
    const [volume, setVolume] = useState(1);
    const [muted, setMuted] = useState(false);

    // Toggle play push 
    const togglePlay = () => {
        if (!videoRef.current) return;
        if (videoRef.current.ended) {
            videoRef.current.currentTime = 0;
        }
        if (isPlaying) {
            videoRef.current.pause();
        } else {
            videoRef.current.play();
        }
        setIsPlaying(!isPlaying);
        resetControlsTimer();
    };

    // Handle video bar controlle
    const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!videoRef.current) return;
        const time = (parseFloat(e.target.value) / 100) * videoRef.current.duration;
        videoRef.current.currentTime = time;
        setProgress(parseFloat(e.target.value));
        resetControlsTimer();
    };

    // Toggle sound mute unmute
    const toggleMute = () => {
        if (!videoRef.current) return;
        videoRef.current.muted = !muted;
        setMuted(!muted);
        resetControlsTimer();
    };

    // Volue controle
    const changeVolume = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!videoRef.current) return;
        const vol = parseFloat(e.target.value);
        videoRef.current.volume = vol;
        setVolume(vol);
        setMuted(vol === 0);
        resetControlsTimer();
    };


    // For full screen and exit
    const goFullscreen = () => {
        if (!document.fullscreenElement) {
            // Enter fullscreen
            if (wrapperRef.current) {
                wrapperRef.current.requestFullscreen();
            }
        } else {
            // Exit fullscreen
            document.exitFullscreen();
        }
        resetControlsTimer();
    };
    return (
        <>
            {/* Controls */}
            <AnimatePresence>
                {
                    showControls && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            className="absolute bottom-0 w-full p-4 bg-gradient-to-t from-black/80 to-transparent flex flex-col gap-3"
                        >
                            {/* Progress Bar */}
                            <input
                                type="range"
                                min="0"
                                max="100"
                                value={progress}
                                onChange={handleSeek}
                                className="w-full accent-red-500"
                            />

                            {/* Buttons */}
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <button
                                        onClick={togglePlay}
                                        className="text-white hover:scale-110 transition-transform"
                                    >
                                        {isPlaying ? <Pause size={28} /> : <Play size={28} />}
                                    </button>

                                    <button
                                        onClick={toggleMute}
                                        className="text-white hover:scale-110 transition-transform"
                                    >
                                        {muted ? <VolumeX size={24} /> : <Volume2 size={24} />}
                                    </button>

                                    <input
                                        type="range"
                                        min="0"
                                        max="1"
                                        step="0.01"
                                        value={volume}
                                        onChange={changeVolume}
                                        className="accent-red-500"
                                    />
                                </div>


                                <div className="flex items-center gap-4">
                                    <button
                                        onClick={() => handleDoubleTap("left")}
                                        className="text-white hover:scale-110 transition-transform"
                                    >
                                        <RotateCcw size={24} />
                                    </button>
                                    <button
                                        onClick={() => handleDoubleTap("right")}
                                        className="text-white hover:scale-110 transition-transform"
                                    >
                                        <RotateCw size={24} />
                                    </button>
                                    <button
                                        onClick={goFullscreen}
                                        className="text-white hover:scale-110 transition-transform"
                                    >
                                        <Maximize size={24} />
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    )
                }
            </AnimatePresence ></>
    );
}

export default memo(VideoController);