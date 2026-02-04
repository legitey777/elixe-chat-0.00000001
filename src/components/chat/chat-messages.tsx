"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import { Member, Profile } from "@/types";
import { createClient } from "@/utils/supabase/client";
import { UserAvatar } from "@/components/user-avatar";

interface MessageWithMemberProfile {
    id: string;
    content: string;
    member_id: string;
    created_at: string;
    members: Member & {
        profiles: Profile
    }
}

interface ChatMessagesProps {
    name: string;
    member: Member;
    chatId: string;
    apiUrl: string;
    socketUrl: string;
    socketQuery: Record<string, string>;
    paramKey: "channelId" | "conversationId";
    paramValue: string;
    type: "channel" | "conversation";
}

export const ChatMessages = ({
    name,
    member,
    chatId,
    apiUrl,
    socketUrl,
    socketQuery,
    paramKey,
    paramValue,
    type
}: ChatMessagesProps) => {
    const supabase = createClient();
    const [messages, setMessages] = useState<any[]>([]);

    // Initial Fetch
    useEffect(() => {
        const fetchMessages = async () => {
            const { data } = await supabase
                .from("messages")
                .select("*, members(*, profiles(*))")
                .eq("channel_id", chatId)
                .order("created_at", { ascending: false }); // Newest first

            if (data) {
                setMessages(data);
            }
        }
        fetchMessages();

        // Realtime Subscription
        const channel = supabase
            .channel(`chat:${chatId}`)
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'messages',
                    filter: `channel_id=eq.${chatId}`
                },
                async (payload) => {
                    // We need to fetch the member styling too...
                    // For efficiency, payload usually doesn't have joins.
                    // We can fetch the single message with relations
                    const { data: newMessage } = await supabase
                        .from("messages")
                        .select("*, members(*, profiles(*))")
                        .eq("id", payload.new.id)
                        .single();

                    if (newMessage) {
                        setMessages((current) => [newMessage, ...current]);
                    }
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        }
    }, [chatId, supabase]);

    return (
        <div className="flex-1 flex flex-col py-4 overflow-y-auto">
            <div className="flex-1" /> {/* Spacer to push messages down */}
            <div className="flex flex-col-reverse mt-auto">
                {messages.map((message) => (
                    <div key={message.id} className="group flex items-center gap-x-2 p-4 hover:bg-black/5 transition w-full">
                        <div className="cursor-pointer hover:drop-shadow-md transition">
                            <UserAvatar src={message.members?.profiles?.avatar_url} />
                        </div>
                        <div className="flex flex-col w-full">
                            <div className="flex items-center gap-x-2">
                                <div className="flex items-center">
                                    <p className="font-semibold text-sm hover:underline cursor-pointer">
                                        {message.members?.profiles?.username}
                                    </p>
                                </div>
                                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                                    {format(new Date(message.created_at), "d MMM yyyy, HH:mm")}
                                </span>
                            </div>
                            <p className={
                                "text-sm text-zinc-600 dark:text-zinc-300"
                            }>
                                {message.content}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
