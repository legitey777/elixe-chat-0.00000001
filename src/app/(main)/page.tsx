import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

const SetupPage = async () => {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return redirect("/login");
    }

    const { data: server } = await supabase
        .from("servers")
        .select("id")
        .limit(1)
        .single();

    if (server) {
        return redirect(`/servers/${server.id}`);
    }

    return (
        <div className="h-full flex items-center justify-center">
            <div className="text-center">
                <h2 className="text-2xl font-bold">Create your first server</h2>
                <p className="text-muted-foreground">You need to join or create a server to get started.</p>
            </div>
        </div>
    );
}

export default SetupPage;
