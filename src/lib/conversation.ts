"use server";

import { createClient } from "@/utils/supabase/server";

export const getOrCreateConversation = async (memberOneId: string, memberTwoId: string) => {
    const supabase = await createClient();

    // Try to find existing
    // Supabase doesn't support complex OR queries easily in one go with JS client for this specific many-to-many check without RPC or weird filters.
    // We check both permutations: (1, 2) or (2, 1).

    const { data: conversation1 } = await supabase
        .from("conversations")
        .select("*, member_one:member_one_id(*, profiles(*)), member_two:member_two_id(*, profiles(*))")
        .eq("member_one_id", memberOneId)
        .eq("member_two_id", memberTwoId)
        .single();

    if (conversation1) return conversation1;

    const { data: conversation2 } = await supabase
        .from("conversations")
        .select("*, member_one:member_one_id(*, profiles(*)), member_two:member_two_id(*, profiles(*))")
        .eq("member_one_id", memberTwoId) // Swapped
        .eq("member_two_id", memberOneId)
        .single();

    if (conversation2) return conversation2;

    // Create new
    const { data: newConversation, error } = await supabase
        .from("conversations")
        .insert({
            member_one_id: memberOneId,
            member_two_id: memberTwoId,
        })
        .select("*, member_one:member_one_id(*, profiles(*)), member_two:member_two_id(*, profiles(*))")
        .single();

    if (error) {
        console.error("[CONVERSATION_CREATE]", error);
        return null;
    }

    return newConversation;
}
