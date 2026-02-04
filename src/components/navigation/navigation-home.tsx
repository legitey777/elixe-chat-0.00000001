"use client";

import Image from "next/image";
import { useParams, useRouter, usePathname } from "next/navigation";

import { cn } from "@/lib/utils";
import { ActionTooltip } from "@/components/action-tooltip";
import { MessageSquare, Home } from "lucide-react";

export const NavigationHome = () => {
    const router = useRouter();
    const pathname = usePathname();

    const onClick = () => {
        router.push(`/me`);
    }

    return (
        <ActionTooltip side="right" align="center" label="Direct Messages">
            <button
                onClick={onClick}
                className="group relative flex items-center"
            >
                <div className={cn(
                    "absolute left-0 bg-primary rounded-r-full transition-all w-[4px]",
                    !pathname?.includes("/me") && "group-hover:h-[20px]",
                    pathname?.includes("/me") ? "h-[36px]" : "h-[8px]"
                )} />
                <div className={cn(
                    "relative group flex mx-3 h-[48px] w-[48px] rounded-[24px] group-hover:rounded-[16px] transition-all overflow-hidden items-center justify-center bg-background dark:bg-neutral-700 group-hover:bg-indigo-500",
                    pathname?.includes("/me") && "bg-indigo-500 rounded-[16px]"
                )}>
                    <Home
                        className="group-hover:text-white transition text-primary dark:text-zinc-200"
                        size={25}
                    />
                </div>
            </button>
        </ActionTooltip>
    )
}
