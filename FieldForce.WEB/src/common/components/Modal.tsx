import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark } from "@fortawesome/free-solid-svg-icons";
import { DetailLoadingOverlay } from "./DetailLoadingOverlay";
import React from "react";

function replaceLoadingWithOverlay(node: React.ReactNode): React.ReactNode {
    if (!node) return node;

    if (React.isValidElement(node)) {
        const props = node.props as any;
        if (
            props &&
            (props.children === "Loading..." ||
                (typeof props.children === "string" && props.children.trim() === "Loading...")) &&
            typeof node.type === "string" &&
            (node.type === "div" || node.type === "span" || node.type === "p")
        ) {
            return <DetailLoadingOverlay message="Loading details, please wait..." />;
        }

        if (props && props.children) {
            if (Array.isArray(props.children)) {
                const newChildren = React.Children.map(props.children, child => replaceLoadingWithOverlay(child));
                return React.cloneElement(node, {}, newChildren);
            } else {
                const newChild = replaceLoadingWithOverlay(props.children);
                return React.cloneElement(node, {}, newChild);
            }
        }
    }

    if (Array.isArray(node)) {
        return React.Children.map(node, child => replaceLoadingWithOverlay(child));
    }

    if (typeof node === "string" && node.trim() === "Loading...") {
        return <DetailLoadingOverlay message="Loading details, please wait..." />;
    }

    return node;
}

export type ModalSize = "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "full" | string;

export interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    children: ReactNode;
    footer?: ReactNode;
    size?: ModalSize;
    closeOnBackdropClick?: boolean;
    bodyClassName?: string;
    hideCloseButton?: boolean;
    headerActions?: ReactNode;
}

export function Modal({
    isOpen,
    onClose,
    title,
    children,
    footer,
    size = "md",
    closeOnBackdropClick = true,
    bodyClassName = "p-2",
    hideCloseButton = false,
    headerActions,
}: ModalProps) {
    const prevIsOpenRef = useRef(false);
    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                onClose();
            }
        };

        if (isOpen) {
            if (!prevIsOpenRef.current) {
                window.dispatchEvent(new CustomEvent("close-all-dropdowns"));
            }
            document.addEventListener("keydown", handleEscape);
            // Lock body scroll when modal is open
            document.body.style.overflow = "hidden";
        }
        prevIsOpenRef.current = isOpen;

        return () => {
            document.removeEventListener("keydown", handleEscape);
            document.body.style.overflow = "unset";
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    // Map size prop to corresponding max-width classes
    const getSizeClass = () => {
        switch (size) {
            case "sm":
                return "max-w-sm";
            case "md":
                return "max-w-lg";
            case "lg":
                return "max-w-3xl";
            case "xl":
                return "max-w-5xl";
            case "2xl":
                return "max-w-6xl w-[95vw]";
            case "3xl":
                return "max-w-7xl w-[96vw]";
            case "4xl":
            case "5xl":
                return "max-w-[97vw] w-full";
            case "full":
                return "max-w-[98%] w-full h-[95vh]";
            default:
                // Allows passing custom arbitrary widths like 'max-w-[800px]'
                return size;
        }
    };

    const handleBackdropClick = () => {
        if (closeOnBackdropClick) {
            onClose();
        }
    };

    return createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-2 sm:p-4 md:p-6">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm transition-opacity"
                onClick={handleBackdropClick}
                aria-hidden="true"
            />

            {/* Modal Container */}
            <div
                className={`relative bg-white dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-2xl shadow-2xl flex flex-col w-full ${getSizeClass()} max-h-[96vh] sm:max-h-[92vh] transition-transform transform scale-100 opacity-100 overflow-auto`}
                role="dialog"
                aria-modal="true"
                aria-labelledby={title ? "modal-title" : undefined}
            >
                {/* Header */}
                {(title || !hideCloseButton) && (
                    <div className="flex items-center justify-between p-2 border-b border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-t-2xl shrink-0">
                        {title ? (
                            <h2 id="modal-title" className="text-lg font-semibold text-gray-800 dark:text-slate-100">
                                {title}
                            </h2>
                        ) : (
                            <div /> /* A spacer if no title but close button exists */
                        )}

                        <div className="flex items-center gap-2">
                            {headerActions}
                            {!hideCloseButton && (
                                <button
                                    onClick={onClose}
                                    className="w-8 h-8 flex items-center justify-center rounded-full text-gray-400 dark:text-slate-400 hover:text-gray-600 dark:hover:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
                                    aria-label="Close modal"
                                >
                                    <FontAwesomeIcon icon={faXmark} className="text-[16px]" />
                                </button>
                            )}
                        </div>
                    </div>
                )}

                {/* Body */}
                <div className={`flex-1 overflow-y-auto custom-scrollbar relative ${bodyClassName}`}>
                    {replaceLoadingWithOverlay(children)}
                </div>

                {/* Footer */}
                {footer && (
                    <div className="p-2 border-t border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-900/90 rounded-b-2xl shrink-0">
                        {footer}
                    </div>
                )}
            </div>
        </div>,
        document.body
    );
}

export default Modal;
