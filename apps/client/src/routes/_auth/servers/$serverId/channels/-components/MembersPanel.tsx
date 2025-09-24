import { useSuspenseQuery } from "@tanstack/react-query";
import { useParams } from "@tanstack/react-router";
import type { inferOutput } from "@trpc/tanstack-react-query";
import { trpcQuery } from "../../../../../../../lib/trpc";
import Avatar from "../../../../../../components/avatar";

interface MembersPanelProps {
  showMembers: boolean;
}

export default function MembersPanel({ showMembers }: MembersPanelProps) {
  const { serverId } = useParams({ strict: false });
  if (!serverId) throw new Error("serverId is required");

  const { data: members } = useSuspenseQuery(
    trpcQuery.servers.memberList.queryOptions({ serverId }),
  );

  const sharedClasses = "bg-base-200 h-full duration-150";

  return (
    <>
      <section
        className={`${sharedClasses} absolute top-0 left-0 w-full transition-transform lg:hidden ${showMembers ? "translate-x-0" : "translate-x-full"}`}
      >
        <MemberList members={members} />
      </section>

      <section
        className={`${sharedClasses} hidden transition-[width] lg:block ${showMembers ? "w-64" : "w-0"}`}
      >
        <MemberList members={members} />
      </section>
    </>
  );
}

function MemberList({
  members,
}: {
  members: inferOutput<typeof trpcQuery.servers.memberList>;
}) {
  return (
    <div className="h-full space-y-4 overflow-y-auto p-4">
      {members.map((member) => (
        <div key={member.profile?.userId} className="flex items-center gap-x-3">
          <Avatar
            name={member.profile?.nickname || "Unknown"}
            src={member.profile?.avatarUrl ?? null}
          />
          <p className="font-semibold">{member.profile?.nickname}</p>
        </div>
      ))}
      {/* {[...Array(20)].map((_, idx) => (
        <div key={idx} className="flex items-center gap-x-3">
          <Avatar name={"Unknown"} src={null} />
          <p className="font-semibold">{`Test User ${idx}`}</p>
        </div>
      ))} */}
    </div>
  );
}
