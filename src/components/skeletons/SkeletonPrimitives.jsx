import { ImageOff } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export const BaseSkeleton = ({ className = "" }) => (
    <div
        aria-hidden="true"
        className={`skeleton-surface rounded-lg border border-white/[0.04] ${className}`}
    />
);

export const TextSkeleton = ({
    lines = 3,
    className = "",
    lineClassName = "h-3.5",
    lastLineWidth = "w-2/3",
}) => (
    <div aria-hidden="true" className={`space-y-2.5 ${className}`}>
        {Array.from({ length: lines }).map((_, index) => (
            <BaseSkeleton
                key={index}
                className={`${lineClassName} ${index === lines - 1 ? lastLineWidth : "w-full"}`}
            />
        ))}
    </div>
);

export const ImageSkeleton = ({ className = "" }) => (
    <BaseSkeleton className={`h-full w-full rounded-xl ${className}`} />
);

export const ButtonSkeleton = ({ className = "h-11 w-40" }) => (
    <BaseSkeleton className={`rounded-full ${className}`} />
);

export const FormFieldSkeleton = ({ multiline = false, className = "" }) => (
    <div aria-hidden="true" className={`space-y-2 ${className}`}>
        <BaseSkeleton className="h-3.5 w-24 rounded-md" />
        <BaseSkeleton
            className={`w-full rounded-xl ${multiline ? "h-28" : "h-12"}`}
        />
    </div>
);

export const CardSkeleton = ({ children, className = "" }) => (
    <div
        aria-hidden="true"
        className={`overflow-hidden rounded-[22px] border border-cyan-300/[0.10] bg-[linear-gradient(145deg,rgba(10,37,76,0.75),rgba(4,18,40,0.88))] p-5 ${className}`}
    >
        {children}
    </div>
);

export const SkeletonImage = ({
    src,
    alt,
    className = "",
    wrapperClassName = "relative h-full w-full",
    skeletonClassName = "",
    loading = "lazy",
    decoding = "async",
    fetchPriority,
    onLoad,
    onError,
    ...rest
}) => {
    const imgRef = useRef(null);
    const [status, setStatus] = useState("loading");

    useEffect(() => {
        const img = imgRef.current;
        if (img && img.complete && img.naturalWidth > 0) {
            setStatus("loaded");
        } else {
            setStatus("loading");
        }
    }, [src]);

    const handleLoad = (event) => {
        setStatus("loaded");
        onLoad?.(event);
    };

    const handleError = (event) => {
        setStatus("error");
        onError?.(event);
    };

    return (
        <div
            className={wrapperClassName}
            aria-busy={status === "loading" ? "true" : undefined}
        >
            {status === "loading" && (
                <ImageSkeleton
                    className={`pointer-events-none absolute inset-0 z-10 rounded-none ${skeletonClassName}`}
                />
            )}
            {status === "error" && (
                <div
                    role="img"
                    aria-label={alt || "Image unavailable"}
                    className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-[linear-gradient(145deg,#0A2348,#061633_60%,#041025)] px-4 text-center text-blue-100/45"
                >
                    <ImageOff size={22} strokeWidth={1.6} className="text-cyan-300/45" />
                    {alt && <span className="line-clamp-2 max-w-[220px] text-[11px] leading-snug">{alt}</span>}
                </div>
            )}
            <img
                ref={imgRef}
                src={src}
                alt={alt}
                loading={loading}
                decoding={decoding}
                fetchPriority={fetchPriority}
                onLoad={handleLoad}
                onError={handleError}
                className={`${className} transition-opacity duration-300 ${
                    status === "loaded" ? "opacity-100" : "opacity-0"
                }`}
                {...rest}
            />
        </div>
    );
};
