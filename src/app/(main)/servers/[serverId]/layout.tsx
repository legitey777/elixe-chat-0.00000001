import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { ServerSidebar } from "@/components/server/server-sidebar";

const ServerLayout = async ({
    children,
    params
}: {
    children: React.ReactNode;
    params: Promise<{ serverId: string }>;
}) => {
    const { serverId } = await params;
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return redirect("/");
    }

    // Check if valid server member
    const { data: member } = await supabase
        .from("members")
        .select("id")
        .eq("profile_id", user.id)
        .eq("server_id", serverId)
        .single();

    if (!member) {
        return redirect("/");
    }

    return (
        <div className="h-full">
            <div
                className="hidden md:flex h-full w-60 z-20 flex-col fixed inset-y-0"
            >
                <ServerSidebar serverId={serverId} />
            </div>
            <main className="h-full md:pl-60">
                {children}
            </main>
        </div>
    );
}

export default ServerLayout;
