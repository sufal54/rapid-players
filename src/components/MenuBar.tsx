

"use client";

import { AnimatePresence, motion } from "framer-motion";
import { memo } from "react";

type MenuProps = {
    showControls: boolean;
    selectFile: () => void;
}

const MenuBar = ({ showControls, selectFile }: MenuProps) => {
    return (
        <>
            <AnimatePresence>
                {showControls && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="absolute z-10 top-0 w-full p-2 bg-gradient-to-t from-black/80 to-transparent flex flex-col gap-3"
                    >
                        <div className="flex w-full gap-3">
                            <button onClick={selectFile}>File</button>
                            <button>Edit</button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence></>
    )
}

export default memo(MenuBar);