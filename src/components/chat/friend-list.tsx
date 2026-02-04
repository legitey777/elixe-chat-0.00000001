"use client";

import { useEffect, useState } from "react";
import { UserAvatar } from "@/components/user-avatar";
import { getFriends } from "@/lib/friends";
import { MessageSquare, MoreVertical, ShieldAlert, ShieldCheck } from "lucide-react";

interface FriendListProps {
    type: "ALL" | "ONLINE" | "PENDING" | "BLOCKED";
}

export const FriendList = ({ type }: FriendListProps) => {
    const [friends, setFriends] = useState<any[]>([]);

    useEffect(() => {
        const fetchFriends = async () => {
            const data = await getFriends();
            // Filter based on type
            let filtered = data;
            if (type === "PENDING") {
                filtered = data.filter((f: any) => f.status === "PENDING");
            } else if (type === "BLOCKED") {
                filtered = data.filter((f: any) => f.status === "BLOCKED");
            } else if (type === "ALL") {
                filtered = data.filter((f: any) => f.status === "ACCEPTED");
            }
            // Online status is not implemented in DB yet, treated as ALL/ACCEPTED for now

            setFriends(filtered);
        };
        fetchFriends();
    }, [type]);

    if (friends.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-full">
                <p className="text-zinc-500 text-sm">No friends found.</p>
            </div>
        )
    }

    return (
        <div className="flex flex-col gap-y-2 mt-4 w-full">
            {friends.map((friend) => (
                <div key={friend.id} className="flex items-center gap-x-2 p-2 hover:bg-zinc-200 dark:hover:bg-zinc-700/50 rounded-md transition cursor-pointer group">
                    <UserAvatar src={friend.avatar_url} />
                    <div className="flex flex-col">
                        <p className="font-semibold text-zinc-700 dark:text-zinc-200">
                            {friend.username}
                        </p>
                        <p className="text-xs text-zinc-500">
                            {friend.status === "PENDING" ? "Incoming Friend Request" : "Online"}
                        </p>
                    </div>
                    <div className="ml-auto flex items-center gap-x-2">
                        <div className="bg-zinc-200 dark:bg-zinc-700 rounded-full p-2 group-hover:bg-zinc-300 dark:group-hover:bg-zinc-600 transition">
                            <MessageSquare className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
                        </div>
                    </div>
                </div>
            ))}
        </div>
    )
}
