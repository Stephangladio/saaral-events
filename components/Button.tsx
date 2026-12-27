import Link from "next/link";
import React from "react";

interface ButtonProps
    extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "color"> {
    isLoading?: boolean;
    href?: string;
    color?: boolean;
    onClick?: React.MouseEventHandler<
        HTMLButtonElement | HTMLAnchorElement
    >;
}

export default function Button({
    children,
    isLoading,
    disabled,
    className = "",
    href,
    onClick,
    color=false,
    ...props
}: ButtonProps) {
    const baseClass =
        "inline-flex items-center justify-center gap-2 rounded-full font-medium transition disabled:opacity-50 disabled:cursor-not-allowed";

    if (href) {
        return (
            <Link
                href={href}
                {...(onClick ? { onClick } : {})}
                className={`${baseClass} ${className} ${color ? "btn" : "ghost"}`}
            >
                {isLoading && (
                    <span
                        className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
                        aria-hidden="true"
                    />
                )}
                {children}
            </Link>
        );
    }

    return (
        <button
            disabled={isLoading || disabled}
            onClick={onClick}
            className={`${baseClass} ${className} ${color ? "btn" : "ghost"}`}
            {...props}
        >
            {isLoading && (
                <span
                    className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
                    aria-hidden="true"
                />
            )}
            {children}
        </button>
    );
}