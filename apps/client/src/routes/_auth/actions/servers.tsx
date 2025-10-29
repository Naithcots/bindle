import { useForm } from "@tanstack/react-form";
import { useMutation } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { trpcQuery } from "../../../../lib/trpc";
import PublicServers from "../-components/public-servers";

export const Route = createFileRoute("/_auth/actions/servers")({
  loader: ({ context: { queryClient, trpc } }) => {
    queryClient.ensureQueryData(
      trpc.servers.list.queryOptions({ joined: false }),
    );
  },
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <main className="p-4">
      <article>
        <h2 className="mb-4 text-3xl font-bold">Server Actions</h2>
        <div className="space-y-5">
          <NewServerSection />
          <ServerSection />
        </div>
      </article>
    </main>
  );
}

function NewServerSection() {
  return (
    <section>
      <h3 className="text-xl font-semibold">Create New</h3>
      <NewServerForm />
    </section>
  );
}

function NewServerForm() {
  const navigate = useNavigate();

  const form = useForm({
    defaultValues: {
      name: "",
    },
    onSubmit: ({ value }) => {
      createServerMutation.mutateAsync(value.name).then(({ id }) => {
        form.reset();
        navigate({ to: "/servers/$serverId", params: { serverId: id } });
      });
    },
  });

  const createServerMutation = useMutation(
    trpcQuery.servers.create.mutationOptions(),
  );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        form.handleSubmit();
      }}
    >
      <form.Field name="name">
        {({ state, handleBlur, handleChange }) => (
          <fieldset className="d-fieldset">
            <legend className="d-fieldset-legend">Server name</legend>
            <input
              type="text"
              value={state.value}
              onBlur={handleBlur}
              onChange={(e) => handleChange(e.target.value)}
              autoComplete="off"
              className="d-input"
              placeholder="My awesome name"
            />
            {/* <p className="d-label">
              You can edit server name later on from settings
            </p> */}
          </fieldset>
        )}
      </form.Field>
      <form.Subscribe selector={(form) => [form.canSubmit, form.isSubmitting]}>
        {([canSubmit, isSubmitting]) => (
          <button
            type="submit"
            disabled={!canSubmit || isSubmitting}
            className="d-btn d-btn-primary mt-2"
          >
            Create
          </button>
        )}
      </form.Subscribe>
      {createServerMutation.isError && (
        <p className="d-text-error mt-2">
          {createServerMutation.error.message}
        </p>
      )}
    </form>
  );
}

function ServerSection() {
  return (
    <section>
      <h3 className="mb-1 text-xl font-semibold">Browse</h3>
      <PublicServers />
    </section>
  );
}
