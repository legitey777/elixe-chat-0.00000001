import { redirect } from "next/navigation";

import { createClient } from "@/utils/supabase/server";
import { getOrCreateConversation } from "@/lib/conversation";
import { ChatHeader } from "@/components/chat/chat-header";
import { ChatMessages } from "@/components/chat/chat-messages";
import { ChatInput } from "@/components/chat/chat-input";

interface MemberIdPageProps {
    params: Promise<{
        memberId: string;
        serverId: string;
    }>;
}

const ConversationPage = async ({
    params
}: MemberIdPageProps) => {
    const { memberId, serverId } = await params;
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return redirect("/");
    }

    const { data: currentMember } = await supabase
        .from("members")
        .select("*")
        .eq("profile_id", user.id)
        .eq("server_id", serverId)
        .single();

    if (!currentMember) {
        return redirect("/");
    }

    const conversation = await getOrCreateConversation(currentMember.id, memberId);

    if (!conversation) {
        return redirect(`/servers/${serverId}`);
    }

    const { member_one, member_two } = conversation;

    const otherMember = member_one.profile_id === user.id ? member_two : member_one;

    return (
        <div className="bg-white dark:bg-[#313338] flex flex-col h-full">
            <ChatHeader
                imageUrl={otherMember.profiles.avatar_url}
                name={otherMember.profiles.username}
                type="conversation"
                serverId={serverId}
            />
            <ChatMessages
                member={currentMember}
                name={otherMember.profiles.username}
                chatId={conversation.id}
                type="conversation"
                apiUrl="/api/direct-messages"
                socketUrl="/api/socket/direct-messages"
                socketQuery={{
                    conversationId: conversation.id,
                }}
                paramKey="conversationId"
                paramValue={conversation.id}
            />
            <ChatInput
                name={otherMember.profiles.username}
                type="conversation"
                apiUrl="/api/socket/direct-messages"
                query={{
                    conversationId: conversation.id,
                }}
            />
        </div>
    );
}

export default ConversationPage;
