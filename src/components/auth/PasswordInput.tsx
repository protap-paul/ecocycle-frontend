
"use client";

import { useState, type ComponentProps } from "react";
import { Eye, EyeOff } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "cn";

type PasswordInputProps = Omit<ComponentProps<typeof Input>, "type">;

export default function PasswordInput({
    className,
    ...props
}: PasswordInputProps) {
    const [isVisible, setIsVisible] = useState(false);

    return (
        <div className="relative">
            <Input
                {...props}
                type={isVisible ? "text" : "password"}
                className={cn("h-11 pr-12", className)}
            />

            <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setIsVisible((previous) => !previous)}
                aria-label={isVisible ? "Hide password" : "Show password"}
                aria-pressed={isVisible}
                className="absolute top-1/2 right-1.5 size-8 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
                {isVisible ? (
                    <EyeOff size={18} />
                ) : (
                    <Eye size={18} />
                )}
            </Button>
        </div>
    );
}
