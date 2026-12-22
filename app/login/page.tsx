import { Suspense } from "react";
import type { Metadata } from "next";
import { Icon } from "@/components/icon";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <div className="loginwrap">
      <div className="logincard">
        <div className="brand">
          <div className="logo">
            <Icon name="logo" />
          </div>
          <div>
            <b>MyITDesk</b>
            <small>Your Personal IT Workspace.</small>
          </div>
        </div>
        <h1>Log in</h1>
        <p className="lead">This is a private workspace.</p>
        <Suspense>
          <LoginForm />
        </Suspense>
        <p className="motto">Find it. Understand it. Fix it. Document it.</p>
      </div>
    </div>
  );
}
