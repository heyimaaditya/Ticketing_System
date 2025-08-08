//import { AuthForm } from "@/components/auth-components";

import { AuthForm } from "@/components/auth-components";

//import { AuthForm } from "@/components/auth-components";

export default function RegisterPage() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
            <AuthForm type="register" />
        </div>
    );
}