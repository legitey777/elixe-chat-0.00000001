"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { createClient } from "@/utils/supabase/client";
import { useModal } from "@/hooks/use-modal-store";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const formSchema = z.object({
    searchTerm: z.string().min(3, "Username must be at least 3 characters."),
});

export const AddFriendModal = () => {
    const { isOpen, onClose, type } = useModal();
    const supabase = createClient();
    const isModalOpen = isOpen && type === "addFriend";

    const [success, setSuccess] = useState("");
    const [error, setError] = useState("");

    const form = useForm({
        resolver: zodResolver(formSchema),
        defaultValues: {
            searchTerm: "",
        }
    });

    const isLoading = form.formState.isSubmitting;

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        try {
            setError("");
            setSuccess("");

            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            // Search in profiles by email OR username
            // Note: 'ilike' is case-insensitive
            const { data: targetProfiles } = await supabase
                .from("profiles")
                .select("id, username, email")
                .or(`email.eq.${values.searchTerm},username.eq.${values.searchTerm}`);

            const targetProfile = targetProfiles?.[0];

            if (!targetProfile) {
                setError("User not found (check capitalization exactly if using username).");
                return;
            }

            if (targetProfile.id === user.id) {
                setError("You cannot add yourself.");
                return;
            }

            // Check if already friends
            const { data: existing } = await supabase
                .from("friends")
                .select("*")
                .or(`and(profile_id_1.eq.${user.id},profile_id_2.eq.${targetProfile.id}),and(profile_id_1.eq.${targetProfile.id},profile_id_2.eq.${user.id})`)
                .single();

            if (existing) {
                setError("Friend request already sent or active.");
                return;
            }

            // Send Request
            await supabase.from("friends").insert({
                profile_id_1: user.id,
                profile_id_2: targetProfile.id,
                status: "PENDING"
            });

            setSuccess(`Friend request sent to ${targetProfile.username || targetProfile.email}!`);
            form.reset();

        } catch (error) {
            console.log(error);
            setError("Something went wrong.");
        }
    }

    const handleClose = () => {
        form.reset();
        setError("");
        setSuccess("");
        onClose();
    }

    return (
        <Dialog open={isModalOpen} onOpenChange={handleClose}>
            <DialogContent className="bg-white dark:bg-[#313338] text-black dark:text-gray-100 p-0 overflow-hidden">
                <DialogHeader className="pt-8 px-6">
                    <DialogTitle className="text-2xl text-center font-bold uppercase">
                        Add a Friend
                    </DialogTitle>
                    <DialogDescription className="text-center text-zinc-500 dark:text-zinc-400">
                        You can add friends with their <b>Username</b> or <b>Email</b>.
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                        <div className="space-y-8 px-6">
                            <FormField
                                control={form.control}
                                name="searchTerm"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className="uppercase text-xs font-bold text-zinc-500 dark:text-zinc-300">
                                            Username or Email
                                        </FormLabel>
                                        <FormControl>
                                            <Input
                                                disabled={isLoading}
                                                className="bg-zinc-200/50 dark:bg-[#1E1F22] border-0 focus-visible:ring-0 text-black dark:text-white focus-visible:ring-offset-0"
                                                placeholder="Enter username or m@example.com"
                                                {...field}
                                            />
                                        </FormControl>
                                        <FormMessage className="text-red-500" />
                                    </FormItem>
                                )}
                            />
                            {error && <p className="text-xs text-rose-500 font-bold">{error}</p>}
                            {success && <p className="text-xs text-green-500 font-bold">{success}</p>}
                        </div>
                        <DialogFooter className="bg-gray-100 dark:bg-[#2B2D31] px-6 py-4">
                            <Button variant="default" disabled={isLoading} className="bg-indigo-500 hover:bg-indigo-600 text-white w-full">
                                Send Friend Request
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}
