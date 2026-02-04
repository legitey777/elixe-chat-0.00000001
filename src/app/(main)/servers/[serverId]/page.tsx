import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

interface ServerPageProps {
    params: Promise<{
        serverId: string;
    }>;
}

const ServerPage = async ({
    params
}: ServerPageProps) => {
    const { serverId } = await params;
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return redirect("/");
    }

    const { data: server } = await supabase
        .from("servers")
        .select("*, channels(name)")
        .eq("id", serverId)
        .single();

    // Default to 'general' or first channel
    // TODO: Ideally find the channel named 'general'

    return (
        <div className="flex flex-col h-full bg-white dark:bg-[#313338] text-primary items-center justify-center">
            <p>Select a channel to start chatting.</p>
        </div>
    );
}

export default ServerPage;
