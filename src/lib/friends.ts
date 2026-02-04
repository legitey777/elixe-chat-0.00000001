import { createClient } from "@/utils/supabase/client";

export async function getFriends() {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return [];

    // Simple fetch for both sides of the relation
    const { data, error } = await supabase
        .from("friends")
        .select(`
            *,
            profile_1:profile_id_1(id, username, avatar_url, email),
            profile_2:profile_id_2(id, username, avatar_url, email)
        `)
        .or(`profile_id_1.eq.${user.id},profile_id_2.eq.${user.id}`);

    if (error) {
        console.error("Error fetching friends:", error);
        return [];
    }

    // Normalize data
    // We want to return the "other" profile
    return data.map((friend: any) => {
        const isProfile1 = friend.profile_id_1 === user.id;
        const otherProfile = isProfile1 ? friend.profile_2 : friend.profile_1;

        // Handle joined data sometimes being an array or object depending on Supabase client version/setup
        // Usually object if 1:1, but verify.
        const profile = Array.isArray(otherProfile) ? otherProfile[0] : otherProfile;

        return {
            id: friend.id,
            status: friend.status,
            ...profile
        };
    });
}
