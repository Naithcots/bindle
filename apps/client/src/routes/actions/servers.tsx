import { useForm } from "@tanstack/react-form";
import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { trpcQuery } from "../../../lib/trpc";

export const Route = createFileRoute("/actions/servers")({
  loader: ({ context: { queryClient, trpc } }) => {
    queryClient.ensureQueryData(trpc.servers.list.queryOptions());
  },
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <main className="p-3">
      <article>
        <h2 className="mb-3 text-2xl font-bold">Server Actions</h2>
        <section className="mb-3">
          <h3 className="text-xl font-semibold">Create new server</h3>
          <NewServerForm />
        </section>
        <section>
          <h3 className="text-xl font-semibold">Browse servers</h3>
          <ServerBrowser />
        </section>
      </article>
    </main>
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

function ServerBrowser() {
  const { data } = useQuery(trpcQuery.servers.list.queryOptions());

  return (
    <section>
      {data?.map((server) => (
        <div key={server.id}>{server.name}</div>
      ))}
    </section>
  );
}
