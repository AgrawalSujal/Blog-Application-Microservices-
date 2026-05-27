"use client";
import React from "react";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import axios from "axios";
import { useAppData, user_service } from "@/context/AppContext";
import Cookies from "js-cookie";
import toast from "react-hot-toast";
import { useGoogleLogin } from "@react-oauth/google";
import { useRouter } from "next/navigation";
import Loading from "@/components/Loading";

const LoginPage = () => {
    const { isAuth, setIsAuth, loading, setLoading, setUser } = useAppData();
    const router = useRouter();

    if (isAuth) router.push("/blogs");
    console.log(isAuth, "is auth");

    const responseGoogle = async (authResult: any) => {
        setLoading(true);
        try {
            if (!authResult?.code) {
                toast.error("Google login failed. Please try again.");
                setLoading(false);
                return;
            }

            const result = await axios.post(`${user_service}/api/v1/login`, {
                code: authResult["code"],
            });

            if (!result.data?.token) {
                toast.error("Login failed: missing token.");
                setLoading(false);
                return;
            }

            Cookies.set("token", result.data.token, {
                expires: 5,
                secure: process.env.NODE_ENV === "production",
                path: "/",
            });
            toast.success(result.data.message);
            setIsAuth(true);
            setLoading(false);
            setUser(result.data.user);
            router.push("/blogs");
        } catch (error) {
            console.log("error", error);
            toast.error("Problem while login you");
            setLoading(false);
        }
    };

    const googleLogin = useGoogleLogin({
        onSuccess: responseGoogle,
        onError: responseGoogle,
        flow: "auth-code",
    });
    return (
        <>
            {loading ? (
                <Loading />
            ) : (
                <div className="w-[350px] m-auto mt-[200px]">
                    <Card className="w-[350px]">
                        <CardHeader>
                            <CardTitle>Login to The Reading Retreat</CardTitle>
                            <CardDescription>Your go to blog app</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Button onClick={googleLogin}>
                                Login with google{" "}
                                <img
                                    src={"/google.png"}
                                    className="w-6 h-6"
                                    alt="google icon"
                                />
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            )}
        </>
    );
};

export default LoginPage;