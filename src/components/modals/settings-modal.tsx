"use client";

import { useState } from "react";
import { User, Mail } from "lucide-react";
import { useModal } from "@/hooks/use-modal-store";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export const SettingsModal = () => {
    const { isOpen, onClose, type } = useModal();
    const isModalOpen = isOpen && type === "editChannel"; // re-using 'editChannel' or add 'settings' to types?
    // Let's stick to adding a new type or reusing one. 
    // Wait, I should add 'settings' type. 
    // For now let's actually just show a placeholder using a new type is cleaner.

    return (
        <Dialog open={false} onOpenChange={() => { }}>
            {/* Placeholder */}
        </Dialog>
    )
}
