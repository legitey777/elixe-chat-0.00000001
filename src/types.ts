export type MemberRole = "ADMIN" | "MODERATOR" | "GUEST";

export type ChannelType = "TEXT" | "AUDIO" | "VIDEO";

export interface Profile {
    id: string;
    username: string | null;
    full_name: string | null;
    avatar_url: string | null;
    email: string;
}

export interface Member {
    id: string;
    role: MemberRole;
    profile_id: string;
    server_id: string;
    created_at: string;
    profiles?: Profile; // Joined
}

export interface Channel {
    id: string;
    name: string;
    type: ChannelType;
    profile_id: string;
    server_id: string;
    created_at: string;
}

export interface Server {
    id: string;
    name: string;
    image_url: string;
    invite_code: string;
    profile_id: string;
    created_at: string;
    channels?: Channel[];
    members?: Member[];
}
