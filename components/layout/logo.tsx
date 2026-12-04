import Link from "next/link";
import { Repeat2 } from "lucide-react";

type LogoProps = {
    compact?: boolean;
    href?: string;
};

export function Logo({ compact = false, href = "/" }: LogoProps) {
    return (
        <Link
            href={href}
            className="flex items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="Ir para a página inicial"
        >
            <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
                <Repeat2 size={20} strokeWidth={2.2}/>
            </span>

            {!compact && (
                <span className="text-xl font-bold tracking-tight text-foreground">
                    FIP<span className="text-primary">naFIP</span>
                </span>
            )}
        </Link>
    );
}