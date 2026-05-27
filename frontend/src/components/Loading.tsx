import React from "react";
import { Loader2 } from "lucide-react";

const Loading = () => {
    return (
        <div className="fixed inset-0 flex items-center justify-center bg-white/80 backdrop-blur-sm z-50">
            <div className="flex flex-col items-center gap-4">

                {/* Rotating Loader */}
                <div className="flex items-center justify-center w-20 h-20 rounded-full bg-blue-100 shadow-lg">
                    <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
                </div>

                {/* Loading Text */}
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-800">
                        Loading...
                    </h2>

                    <p className="text-sm text-gray-500 mt-1">
                        Please wait while we fetch your data
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Loading;