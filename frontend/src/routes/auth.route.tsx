import AuthLayout from "@/components/layouts/auth-layout";
import SignIn from "@/pages/auth/sign-in";
import SignUp from "@/pages/auth/sign-up";
import { Navigate, type RouteObject } from "react-router";

export const authRoutes: RouteObject[] = [
    {
        path: "/auth",
        element: <AuthLayout />,
        children: [
            {
                index: true,
                element: <Navigate replace to="sign-in" />
            },
            {  
                path: "sign-up",
                element: <SignUp />
            },
            {
                path: "sign-in",
                element: <SignIn />
            }
        ]
    }
]
