import { useMutation } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { trpcQuery } from "../../../lib/trpc";
import Modal from "../../components/modal";
import { useAuth } from "../../providers/auth/auth-context";

export const Route = createFileRoute("/account/guest")({
  component: RouteComponent,
});

function RouteComponent() {
  const auth = useAuth();
  const navigate = useNavigate();
  const createGuestMutation = useMutation(
    trpcQuery.auth.signUpGuest.mutationOptions(),
  );
  const signInMutation = useMutation(trpcQuery.auth.signIn.mutationOptions());

  const isGuestUserCreated =
    createGuestMutation.status === "success" && createGuestMutation.data;

  return (
    <main>
      <Modal id="modal_account" open cancelable={false}>
        <div className="d-modal-box">
          <h1 className="mb-2 text-lg font-bold">Create Guest Account</h1>
          {createGuestMutation.status === "error" && (
            <div className="d-alert d-alert-error">
              An error occurred while creating the guest account. Please try
              again.
            </div>
          )}
          {isGuestUserCreated ? (
            <div>
              <h2 className="font-semibold">
                Your guest account has been created successfully!
              </h2>
              <p>Email: {createGuestMutation.data.email}</p>
              <p>Password: {createGuestMutation.data.password}</p>
              <p>
                Please store the credentials securely. They will not be shown
                again.
              </p>
            </div>
          ) : (
            <div className="d-alert d-alert-info">
              Please click the button below to create a guest account.
            </div>
          )}
          <div className="mt-3">
            {!isGuestUserCreated && (
              <button
                type="button"
                disabled={createGuestMutation.status === "pending"}
                onClick={() => createGuestMutation.mutate()}
                className="d-btn d-btn-primary"
              >
                Show credentials
              </button>
            )}
            {isGuestUserCreated && (
              <button
                type="button"
                disabled={signInMutation.status === "pending"}
                onClick={() => {
                  signInMutation.mutate(
                    {
                      email: createGuestMutation.data.email,
                      password: createGuestMutation.data.password,
                    },
                    {
                      onSuccess: (data) => {
                        auth.signIn(data.user, data.token);
                        navigate({ to: "/" });
                      },
                    },
                  );
                }}
                className="d-btn d-btn-success"
              >
                Sign In using credentials
              </button>
            )}
          </div>
        </div>
      </Modal>
    </main>
  );
}
