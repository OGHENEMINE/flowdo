import { createBrowserRouter } from "react-router";
import AppLayout from "../components/layouts/app-layout";
import NotFound from "../pages/not-found";
import { dashboardRoutes } from "./dashboard.route";
import ErrorBoundary from "../pages/error-boundary";
import { authRoutes } from "./auth.route";

export const router = createBrowserRouter([
    {
        element: <AppLayout/>,
        errorElement: <ErrorBoundary />,
        children: [
            ...authRoutes,
            ...dashboardRoutes,
            {
                path: "*",
                element: <NotFound/>
            },
            {
                path: "authorized",
                element: <div>Unauthorized</div>
            }
        ]
    }
])
