
import { redirect } from "next/navigation";
import Link from "next/link";
import { Hash, Volume2, Video, Crown, Shield } from "lucide-react";
import { ChannelType } from "@/types";
import { createClient } from "@/utils/supabase/server";
import { ServerHeader } from "./server-header";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { ServerMember } from "./server-member";

interface ServerSidebarProps {
    serverId: string;
}

const iconMap = {
    TEXT: Hash,
    AUDIO: Volume2,
    VIDEO: Video,
};

const roleIconMap = {
    ADMIN: <Crown className="h-3 w-3 text-yellow-500" />,
    MODERATOR: <Shield className="h-3 w-3 text-indigo-500" />,
    GUEST: null,
};

export const ServerSidebar = async ({
    serverId
}: ServerSidebarProps) => {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return redirect("/login");
    }

    const { data: server } = await supabase
        .from("servers")
        .select("*, channels(*), members(*, profiles(*))")
        .eq("id", serverId)
        .single();

    if (!server) {
        return redirect("/");
    }

    const channels = server.channels || [];
    const members = server.members || [];

    const textChannels = channels.filter((channel: any) => channel.type === "TEXT");
    const audioChannels = channels.filter((channel: any) => channel.type === "AUDIO");
    const videoChannels = channels.filter((channel: any) => channel.type === "VIDEO");

    const myMember = members.find((member: any) => member.profile_id === user.id);
    const role = myMember?.role;

    return (
        <div className="flex flex-col h-full text-primary w-full dark:bg-[#2B2D31] bg-[#F2F3F5]">
            <ServerHeader
                server={server}
                role={role}
            />
            <ScrollArea className="flex-1 px-3">
                {/* Text Channels */}
                {textChannels.length > 0 && (
                    <div className="mb-2">
                        <div className="flex items-center justify-between py-2">
                            <p className="text-xs uppercase font-semibold text-zinc-500 dark:text-zinc-400">
                                Text Channels
                            </p>
                        </div>
                        <div className="space-y-[2px]">
                            {textChannels.map((channel: any) => {
                                const Icon = iconMap[channel.type as keyof typeof iconMap];
                                return (
                                    <Link
                                        key={channel.id}
                                        href={`/servers/${serverId}/channels/${channel.id}`}
                                        className="group px-2 py-2 rounded-md flex items-center gap-x-2 w-full hover:bg-zinc-700/10 dark:hover:bg-zinc-700/50 transition mb-1"
                                    >
                                        <Icon className="flex-shrink-0 w-5 h-5 text-zinc-500 dark:text-zinc-400" />
                                        <p className="line-clamp-1 font-semibold text-sm text-zinc-500 group-hover:text-zinc-600 dark:text-zinc-400 dark:group-hover:text-zinc-300 transition">
                                            {channel.name}
                                        </p>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Audio Channels */}
                {audioChannels.length > 0 && (
                    <div className="mb-2">
                        <div className="flex items-center justify-between py-2">
                            <p className="text-xs uppercase font-semibold text-zinc-500 dark:text-zinc-400">
                                Voice Channels
                            </p>
                        </div>
                        <div className="space-y-[2px]">
                            {audioChannels.map((channel: any) => {
                                const Icon = iconMap[channel.type as keyof typeof iconMap];
                                return (
                                    <Link
                                        key={channel.id}
                                        href={`/servers/${serverId}/channels/${channel.id}`}
                                        className="group px-2 py-2 rounded-md flex items-center gap-x-2 w-full hover:bg-zinc-700/10 dark:hover:bg-zinc-700/50 transition mb-1"
                                    >
                                        <Icon className="flex-shrink-0 w-5 h-5 text-zinc-500 dark:text-zinc-400" />
                                        <p className="line-clamp-1 font-semibold text-sm text-zinc-500 group-hover:text-zinc-600 dark:text-zinc-400 dark:group-hover:text-zinc-300 transition">
                                            {channel.name}
                                        </p>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Video Channels */}
                {videoChannels.length > 0 && (
                    <div className="mb-2">
                        <div className="flex items-center justify-between py-2">
                            <p className="text-xs uppercase font-semibold text-zinc-500 dark:text-zinc-400">
                                Video Channels
                            </p>
                        </div>
                        <div className="space-y-[2px]">
                            {videoChannels.map((channel: any) => {
                                const Icon = iconMap[channel.type as keyof typeof iconMap];
                                return (
                                    <Link
                                        key={channel.id}
                                        href={`/servers/${serverId}/channels/${channel.id}`}
                                        className="group px-2 py-2 rounded-md flex items-center gap-x-2 w-full hover:bg-zinc-700/10 dark:hover:bg-zinc-700/50 transition mb-1"
                                    >
                                        <Icon className="flex-shrink-0 w-5 h-5 text-zinc-500 dark:text-zinc-400" />
                                        <p className="line-clamp-1 font-semibold text-sm text-zinc-500 group-hover:text-zinc-600 dark:text-zinc-400 dark:group-hover:text-zinc-300 transition">
                                            {channel.name}
                                        </p>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Members */}
                {members.length > 0 && (
                    <div className="mb-2">
                        <Separator className="bg-zinc-200 dark:bg-zinc-700 rounded-md my-2" />
                        <div className="flex items-center justify-between py-2">
                            <p className="text-xs uppercase font-semibold text-zinc-500 dark:text-zinc-400">
                                Members — {members.length}
                            </p>
                        </div>
                        <div className="space-y-[2px]">
                            {members.map((member: any) => (
                                <ServerMember
                                    key={member.id}
                                    member={member}
                                    server={server}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </ScrollArea>
        </div>
    )
}
