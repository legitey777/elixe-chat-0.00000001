"use client";

import { Smile } from "lucide-react";
import Picker from "emoji-picker-react";
import { useTheme } from "next-themes";

import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";

interface EmojiPickerProps {
    onChange: (value: string) => void;
}

export const EmojiPicker = ({
    onChange,
}: EmojiPickerProps) => {
    const { theme } = useTheme();

    return (
        <Popover>
            <PopoverTrigger asChild>
                <Smile
                    className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition cursor-pointer"
                />
            </PopoverTrigger>
            <PopoverContent
                side="right"
                sideOffset={40}
                className="bg-transparent border-none shadow-none drop-shadow-none mb-16"
            >
                <Picker
                    theme={theme as any}
                    onEmojiClick={(data: any) => onChange(data.emoji)}
                />
            </PopoverContent>
        </Popover>
    )
}
