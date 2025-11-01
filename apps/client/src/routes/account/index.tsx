import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import Modal from "../../components/modal";
import SignInForm from "./-components/sign-in-form";
import SignUpForm from "./-components/sign-up-form";

export const Route = createFileRoute("/account/")({
  beforeLoad: ({ context }) => {
    if (context.auth.user) {
      throw redirect({ to: "/" });
    }
  },
  component: RouteComponent,
});

function RouteComponent() {
  const navigate = useNavigate();
  const [type, setType] = useState<"sign-in" | "sign-up">("sign-in");
  const toggleType = () =>
    setType((prev) => (prev === "sign-in" ? "sign-up" : "sign-in"));

  return (
    <main>
      <Modal id="modal_account" open cancelable={false}>
        <div className="d-modal-box max-w-sm">
          <h3 className="mb-2 font-bold text-lg">Welcome to Bindle!</h3>
          {type === "sign-in" ? <SignInForm /> : <SignUpForm />}
          <div className="d-divider">OR</div>
          <div className="space-y-3">
            <button
              type="button"
              className="d-btn d-btn-outline d-btn-accent mx-auto block w-full"
              onClick={toggleType}
            >
              {type === "sign-in" ? "Sign Up" : "Sign In"}
            </button>
            <button
              type="button"
              className="d-btn d-btn-outline d-btn-secondary mx-auto block w-full"
              onClick={() => navigate({ to: "/account/guest" })}
            >
              Continue as Guest
            </button>
          </div>
        </div>
      </Modal>
    </main>
  );
}
