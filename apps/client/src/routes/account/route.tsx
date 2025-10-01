import { createFileRoute, redirect } from "@tanstack/react-router";
import { useState } from "react";
import Modal from "../../components/modal";
import SignInForm from "./-components/sign-in-form";
import SignUpForm from "./-components/sign-up-form";

export const Route = createFileRoute("/account")({
  beforeLoad: ({ context }) => {
    if (context.auth.user) {
      throw redirect({ to: "/" });
    }
  },
  component: RouteComponent,
});

function RouteComponent() {
  const [type, setType] = useState<"sign-in" | "sign-up">("sign-in");
  const toggleType = () =>
    setType((prev) => (prev === "sign-in" ? "sign-up" : "sign-in"));

  return (
    <main>
      <Modal id="modal_account" open cancelable={false}>
        <div className="d-modal-box">
          <h3 className="mb-2 text-lg font-bold">Welcome to Bindle!</h3>
          {type === "sign-in" ? <SignInForm /> : <SignUpForm />}
          <div className="d-divider">OR</div>
          <button
            className="d-btn d-btn-outline d-btn-dash d-btn-accent mx-auto block w-full"
            onClick={toggleType}
          >
            {type === "sign-in" ? "Sign Up" : "Sign In"}
          </button>
        </div>
      </Modal>
    </main>
  );
}
