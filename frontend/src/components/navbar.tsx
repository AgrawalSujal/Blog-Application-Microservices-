"use client";

import Link from "next/link";
import React, { useState } from "react";
import { Button } from "./ui/button";
import {
    CircleUserRound,
    LogIn,
    Menu,
    X,
    BookOpen,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { useAppData } from "@/context/AppContext";

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);

    const { loading, isAuth } = useAppData();

    return (
        <header className="sticky top-0 z-50 w-full border-b bg-white/80 backdrop-blur-lg">
            <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">

                {/* Logo */}
                <Link
                    href="/blogs"
                    className="flex items-center gap-2 group"
                >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 shadow-md transition-transform duration-300 group-hover:scale-105">
                        <BookOpen className="h-5 w-5 text-white" />
                    </div>

                    <div className="flex flex-col">
                        <span className="text-lg font-bold tracking-tight text-gray-900">
                            The Reading Retreat
                        </span>

                        <span className="hidden sm:block text-xs text-gray-500">
                            Discover stories worth reading
                        </span>
                    </div>
                </Link>

                {/* Desktop Navigation */}
                <ul className="hidden md:flex items-center gap-8">
                    <li>
                        <Link
                            href="/blogs"
                            className="text-sm font-medium text-gray-700 transition-colors duration-200 hover:text-blue-600"
                        >
                            Home
                        </Link>
                    </li>

                    {isAuth && (
                        <li>
                            <Link
                                href="/blog/saved"
                                className="text-sm font-medium text-gray-700 transition-colors duration-200 hover:text-blue-600"
                            >
                                Saved Blogs
                            </Link>
                        </li>
                    )}

                    {!loading && (
                        <li>
                            {isAuth ? (
                                <Link
                                    href="/profile"
                                    className="flex items-center justify-center rounded-full border border-gray-200 p-2 text-gray-700 transition-all duration-200 hover:border-blue-500 hover:text-blue-600 hover:shadow-md"
                                >
                                    <CircleUserRound className="h-5 w-5" />
                                </Link>
                            ) : (
                                <Link href="/login">
                                    <Button
                                        className="rounded-full px-5"
                                    >
                                        <LogIn className="mr-2 h-4 w-4" />
                                        Login
                                    </Button>
                                </Link>
                            )}
                        </li>
                    )}
                </ul>

                {/* Mobile Menu Button */}
                <div className="md:hidden">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setIsOpen(!isOpen)}
                        className="rounded-full"
                    >
                        {isOpen ? (
                            <X className="h-6 w-6" />
                        ) : (
                            <Menu className="h-6 w-6" />
                        )}
                    </Button>
                </div>
            </nav>

            {/* Mobile Navigation */}
            <div
                className={cn(
                    "md:hidden overflow-hidden transition-all duration-300 ease-in-out border-t bg-white/95 backdrop-blur-lg",
                    isOpen
                        ? "max-h-96 opacity-100"
                        : "max-h-0 opacity-0"
                )}
            >
                <ul className="flex flex-col gap-2 px-6 py-5">

                    <li>
                        <Link
                            href="/blogs"
                            onClick={() => setIsOpen(false)}
                            className="block rounded-lg px-4 py-3 text-sm font-medium text-gray-700 transition-all duration-200 hover:bg-blue-50 hover:text-blue-600"
                        >
                            Home
                        </Link>
                    </li>

                    {isAuth && (
                        <li>
                            <Link
                                href="/blog/saved"
                                onClick={() => setIsOpen(false)}
                                className="block rounded-lg px-4 py-3 text-sm font-medium text-gray-700 transition-all duration-200 hover:bg-blue-50 hover:text-blue-600"
                            >
                                Saved Blogs
                            </Link>
                        </li>
                    )}

                    {!loading && (
                        <li className="pt-2">
                            {isAuth ? (
                                <Link
                                    href="/profile"
                                    onClick={() => setIsOpen(false)}
                                    className="flex items-center gap-3 rounded-lg border px-4 py-3 text-sm font-medium text-gray-700 transition-all duration-200 hover:border-blue-500 hover:bg-blue-50 hover:text-blue-600"
                                >
                                    <CircleUserRound className="h-5 w-5" />
                                    Profile
                                </Link>
                            ) : (
                                <Link
                                    href="/login"
                                    onClick={() => setIsOpen(false)}
                                >
                                    <Button className="w-full rounded-lg">
                                        <LogIn className="mr-2 h-4 w-4" />
                                        Login
                                    </Button>
                                </Link>
                            )}
                        </li>
                    )}
                </ul>
            </div>
        </header>
    );
};

export default Navbar;