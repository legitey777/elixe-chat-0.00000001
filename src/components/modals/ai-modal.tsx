"use client";

import { useState } from "react";
import { Bot, Send } from "lucide-react";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useModal } from "@/hooks/use-modal-store";
import { cn } from "@/lib/utils";

interface Message {
    role: "user" | "assistant";
    content: string;
}

export const AiModal = () => {
    const { isOpen, onClose, type } = useModal();
    const isModalOpen = isOpen && type === "aiRequest";

    const [messages, setMessages] = useState<Message[]>([
        { role: "assistant", content: "Hello! I am your AI assistant. How can I help you today?" }
    ]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMessage: Message = { role: "user", content: input };
        setMessages((prev) => [...prev, userMessage]);
        setInput("");
        setIsLoading(true);

        try {
            const response = await fetch("/api/ai", {
                method: "POST",
                body: JSON.stringify({ messages: [...messages, userMessage] }),
            });

            const data = await response.json();

            setMessages((prev) => [...prev, data]);
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <Dialog open={isModalOpen} onOpenChange={onClose}>
            <DialogContent className="bg-white dark:bg-[#313338] text-black dark:text-white p-0 overflow-hidden h-[600px] flex flex-col">
                <DialogHeader className="pt-8 px-6 pb-4 border-b-2 border-neutral-200 dark:border-neutral-800">
                    <DialogTitle className="text-2xl text-center font-bold flex items-center justify-center gap-x-2">
                        <Bot className="w-8 h-8 text-indigo-500" />
                        AI Assistant
                    </DialogTitle>
                </DialogHeader>
                <ScrollArea className="flex-1 p-6">
                    <div className="flex flex-col gap-y-4">
                        {messages.map((msg, i) => (
                            <div
                                key={i}
                                className={cn(
                                    "p-4 rounded-lg text-sm max-w-[80%]",
                                    msg.role === "user"
                                        ? "bg-indigo-500 text-white self-end"
                                        : "bg-zinc-200 dark:bg-zinc-700 self-start"
                                )}
                            >
                                {msg.content}
                            </div>
                        ))}
                        {isLoading && (
                            <div className="bg-zinc-200 dark:bg-zinc-700 self-start p-4 rounded-lg text-sm italic">
                                Thinking...
                            </div>
                        )}
                    </div>
                </ScrollArea>
                <div className="p-6 bg-neutral-100 dark:bg-[#1E1F22]">
                    <form onSubmit={onSubmit} className="flex gap-x-2">
                        <Input
                            disabled={isLoading}
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask me anything..."
                            className="bg-zinc-200/90 dark:bg-zinc-700/75 border-none border-0 focus-visible:ring-0 focus-visible:ring-offset-0 text-zinc-600 dark:text-zinc-200"
                        />
                        <Button disabled={isLoading} size="icon" variant="default" className="bg-indigo-500 hover:bg-indigo-600">
                            <Send className="w-4 h-4 text-white" />
                        </Button>
                    </form>
                </div>
            </DialogContent>
        </Dialog>
    )
}
