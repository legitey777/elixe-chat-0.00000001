"use client";

import { useEffect, useState } from "react";
import { Users, MessageSquare } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { UserAvatar } from "@/components/user-avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { useModal } from "@/hooks/use-modal-store";
import { FriendList } from "@/components/chat/friend-list";

export default function MePage() {
    // This page will list friends and active DMs
    // It mocks the "Discord Home" feel
    const { onOpen } = useModal();

    return (
        <div className="bg-white dark:bg-[#313338] h-full flex">
            <div className="w-60 bg-[#F2F3F5] dark:bg-[#2B2D31] flex flex-col h-full border-r border-[#E3E5E8] dark:border-[#1F2023]">
                <div className="p-4 h-12 flex items-center shadow-sm text-sm font-semibold text-zinc-500 dark:text-zinc-400">
                    Find or start a conversation
                </div>
                <div className="p-2">
                    <Button variant="ghost" className="w-full justify-start gap-x-2 text-zinc-500 dark:text-zinc-400 bg-zinc-200/50 dark:bg-zinc-700/50">
                        <Users className="h-4 w-4" />
                        Friends
                    </Button>
                    <div className="mt-4 px-2 text-xs font-semibold text-zinc-500 uppercase">
                        Direct Messages
                    </div>
                    {/* DM List would go here */}
                </div>
            </div>

            <div className="flex-1 flex flex-col h-full">
                <div className="h-12 border-b border-[#E3E5E8] dark:border-[#1F2023] flex items-center px-4 gap-x-4 bg-white dark:bg-[#313338]">
                    <div className="flex items-center gap-x-2 text-zinc-500 dark:text-zinc-200 font-semibold">
                        <Users className="h-5 w-5" />
                        Friends
                    </div>
                    <div className="h-6 w-[1px] bg-zinc-300 dark:bg-zinc-600 mx-2" />
                    <Button size="sm" variant="secondary" className="bg-transparent text-zinc-900 dark:text-zinc-100 font-semibold hover:bg-zinc-200 dark:hover:bg-zinc-700/50">
                        Online
                    </Button>
                    <Button size="sm" variant="ghost" className="text-zinc-500 hover:text-zinc-600 dark:hover:text-zinc-300">
                        All
                    </Button>
                    <Button size="sm" variant="ghost" className="text-zinc-500 hover:text-zinc-600 dark:hover:text-zinc-300">
                        Pending
                    </Button>
                    <Button size="sm" variant="ghost" className="text-zinc-500 hover:text-zinc-600 dark:hover:text-zinc-300">
                        Blocked
                    </Button>
                    <Button onClick={() => onOpen("addFriend")} size="sm" className="bg-green-600 text-white hover:bg-green-700 ml-auto">
                        Add Friend
                    </Button>
                </div>

                <div className="flex-1 p-4 flex flex-col items-center justify-center">
                    <div className="relative h-40 w-60">
                        {/* Empty State Image Placeholder */}
                        <div className="absolute inset-0 bg-zinc-200 dark:bg-zinc-700 rounded-md opacity-20 animate-pulse" />
                    </div>
                    <p className="text-zinc-500 text-sm mt-4">
                        Wumpus is waiting on friends. You don't have anyone to play with yet.
                    </p>
                </div>
            </div>

            <div className="w-[360px] border-l border-[#E3E5E8] dark:border-[#1F2023] bg-[#F2F3F5] dark:bg-[#313338] h-full hidden lg:flex flex-col p-4">
                <h2 className="font-bold text-xl mb-4 text-zinc-700 dark:text-zinc-200">Active Now</h2>
                <div className="text-center mt-10 text-zinc-500 text-sm">
                    It's quiet for now...
                </div>
            </div>
        </div>
    )
}
