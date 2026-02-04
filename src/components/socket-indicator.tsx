"use client";

import { Badge } from "@/components/ui/badge";

export const SocketIndicator = () => {
    // This is a placeholder for real socket connection status
    // In production, you'd check actual WebSocket connection state
    const isConnected = true;

    if (!isConnected) {
        return (
            <Badge
                variant="outline"
                className="bg-yellow-600 text-white border-none"
            >
                Reconnecting...
            </Badge>
        )
    }

    return (
        <Badge
            variant="outline"
            className="bg-emerald-600 text-white border-none"
        >
            Live
        </Badge>
    )
}
