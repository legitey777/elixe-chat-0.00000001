"use client";

import { Bot } from "lucide-react";
import { useModal } from "@/hooks/use-modal-store";
import { ActionTooltip } from "@/components/action-tooltip";

export const AiButton = () => {
    const { onOpen } = useModal();

    return (
        <ActionTooltip side="bottom" align="center" label="Ask AI">
            <button
                onClick={() => onOpen("aiRequest")}
                className="group flex items-center"
            >
                <div className="flex mx-3 h-[48px] w-[48px] rounded-[24px] group-hover:rounded-[16px] transition-all overflow-hidden items-center justify-center bg-background dark:bg-neutral-700 group-hover:bg-indigo-500">
                    <Bot
                        className="group-hover:text-white transition text-indigo-500"
                        size={25}
                    />
                </div>
            </button>
        </ActionTooltip>
    )
}
