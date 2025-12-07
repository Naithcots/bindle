import { useForm } from "@tanstack/react-form";
import { useNavigate } from "@tanstack/react-router";
import { $api } from "@/api/client";
import { signInInput } from "../../../../../server/src/trpc/routers/auth/input/sign-in.input";
import { useAuth } from "../../../providers/auth/auth-context";
import FieldInfo from "./field-info";
import type { z } from "zod";

const formSchema = signInInput;
type FormValues = z.infer<typeof formSchema>;

const defaultValues: FormValues = {
  email: "",
  password: "",
};

export default function SignInForm() {
  const navigate = useNavigate();
  const auth = useAuth();
  // const signInMutation = useMutation(trpc.auth.signIn.mutationOptions());
  const signInMutation = $api.useMutation("post", "/auth/signin");

  const form = useForm({
    defaultValues: defaultValues,
    validators: {
      onSubmit: formSchema,
    },
    onSubmit: async ({ value }) => {
      signInMutation.mutate(
        { body: value },
        {
          onSuccess: (data) => {
            auth.signIn(data.user, data.token);
            navigate({ to: "/" });
          },
        },
      );
    },
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        form.handleSubmit();
      }}
    >
      <form.Field name="email">
        {(field) => (
          <fieldset className="d-fieldset">
            <legend className="d-fieldset-legend">E-mail</legend>
            <input
              type="text"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
              placeholder="you@example.com"
              className="d-input w-full"
            />
            <FieldInfo field={field} />
          </fieldset>
        )}
      </form.Field>

      <form.Field name="password">
        {(field) => (
          <fieldset className="d-fieldset">
            <legend className="d-fieldset-legend">Password</legend>
            <input
              type="password"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
              placeholder="P@ssw0rd"
              className="d-input w-full"
            />
            <FieldInfo field={field} />
          </fieldset>
        )}
      </form.Field>

      <form.Subscribe
        selector={(state) => [state.canSubmit, state.isSubmitting]}
      >
        {([canSubmit, isSubmitting]) => (
          <button
            type="submit"
            disabled={!canSubmit || isSubmitting}
            className="d-btn d-btn-primary mt-4 w-full"
          >
            {isSubmitting ? (
              <span className="d-loading d-loading-spinner" />
            ) : (
              "Sign In"
            )}
          </button>
        )}
      </form.Subscribe>
      {signInMutation.isError && (
        <div role="alert" className="d-alert d-alert-error mt-3">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6 shrink-0 stroke-current"
            fill="none"
            viewBox="0 0 24 24"
          >
            <title>Sign in error</title>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <span>{signInMutation.error.message}</span>
        </div>
      )}
    </form>
  );
}
