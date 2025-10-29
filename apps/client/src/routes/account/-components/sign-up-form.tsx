import { useForm } from "@tanstack/react-form";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import type { z } from "zod";
import { signUpInput } from "../../../../../server/src/trpc/routers/auth/input/sign-up.input";
import { trpcQuery } from "../../../../lib/trpc";
import FieldInfo from "./field-info";

const formSchema = signUpInput;
type FormValues = z.infer<typeof formSchema>;

const defaultValues: FormValues = {
  email: "",
  nickname: "",
  password: "",
  confirmPassword: "",
};

export default function SignUpForm() {
  const navigate = useNavigate();
  const signUpMutation = useMutation(trpcQuery.auth.signUp.mutationOptions());

  const form = useForm({
    defaultValues: defaultValues,
    validators: {
      onSubmit: formSchema,
    },
    onSubmit: async ({ formApi, value }) => {
      signUpMutation.mutate(value, {
        onSuccess: () => {
          formApi.reset();
          navigate({ to: "/" });
        },
      });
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

      <form.Field name="nickname">
        {(field) => (
          <fieldset className="d-fieldset">
            <legend className="d-fieldset-legend">Nickname</legend>
            <input
              type="text"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
              placeholder="yourcoolname"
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

      <form.Field
        name="confirmPassword"
        validators={{
          onChangeListenTo: ["password"],
          onChange: ({ value, fieldApi }) => {
            const password = fieldApi.form.getFieldValue("password");
            if (value !== password) {
              return "Passwords do not match";
            }
            return undefined;
          },
        }}
      >
        {(field) => (
          <fieldset className="d-fieldset">
            <legend className="d-fieldset-legend">Confirm Password</legend>
            <input
              type="password"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
              placeholder="P@ssw0rdAg@in"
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
              "Sign Up"
            )}
          </button>
        )}
      </form.Subscribe>
      {signUpMutation.isError && (
        <div role="alert" className="d-alert d-alert-error mt-3">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6 shrink-0 stroke-current"
            fill="none"
            viewBox="0 0 24 24"
          >
            <title>Sign up error</title>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <span>{signUpMutation.error.message}</span>
        </div>
      )}
    </form>
  );
}
