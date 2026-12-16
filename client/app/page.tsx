import Link from "next/link";
import { redirect } from "next/navigation";
import { BookOpenIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { authRoutes, getSession } from "@/features/auth";

export default async function HomePage() {
    const session = await getSession();

    if (session) {
        redirect(authRoutes.dashboard);
    }

    return (
        <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-background p-6">
            <div className="flex max-w-lg flex-col items-center gap-4 text-center">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <BookOpenIcon className="size-6" />
                </span>
                <h1 className="font-heading text-3xl font-semibold tracking-tight">
                    Knowvia
                </h1>
                <p className="text-muted-foreground">
                    Sign in to start chatting with your books.
                </p>
                <Button
                    nativeButton={false}
                    render={<Link href={authRoutes.login} prefetch={true} />}
                >
                    Get started
                </Button>
            </div>
        </div>
    );
}
