import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

interface InviteCodePageProps {
    params: {
        inviteCode: string; // The URL param
    }
}

const InviteCodePage = async ({
    params
}: InviteCodePageProps) => {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return redirect("/");
    }

    if (!params.inviteCode) {
        return redirect("/");
    }

    // Check if existing member
    const { data: existingServer } = await supabase
        .from("servers")
        .select("*, members(profile_id)")
        .eq("invite_code", params.inviteCode)
        .single();

    if (existingServer) {
        const isMember = existingServer.members.some((m: any) => m.profile_id === user.id);

        if (isMember) {
            return redirect(`/servers/${existingServer.id}`);
        }

        // Join Server
        await supabase.from("members").insert({
            profile_id: user.id,
            server_id: existingServer.id,
            role: "GUEST"
        });

        return redirect(`/servers/${existingServer.id}`);
    }

    return redirect("/");
}

export default InviteCodePage;
