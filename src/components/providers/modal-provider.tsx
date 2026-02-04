"use client";

import { useEffect, useState } from "react";
import { CreateServerModal } from "@/components/modals/create-server-modal";
import { InviteModal } from "@/components/modals/invite-modal";
import { AiModal } from "@/components/modals/ai-modal";
import { SettingsModal } from "@/components/modals/settings-modal";
import { MessageFileModal } from "@/components/modals/message-file-modal";
import { AddFriendModal } from "@/components/modals/add-friend-modal";
import { CreateChannelModal } from "@/components/modals/create-channel-modal";
import { EditServerModal } from "@/components/modals/edit-server-modal";
import { MembersModal } from "@/components/modals/members-modal";

export const ModalProvider = () => {
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    if (!isMounted) {
        return null;
    }

    return (
        <>
            <CreateServerModal />
            <InviteModal />
            <AiModal />
            <SettingsModal />
            <MessageFileModal />
            <AddFriendModal />
            <CreateChannelModal />
            <EditServerModal />
            <MembersModal />
        </>
    )
}
