import { FollowupPersonRef } from "@/data/followup";
import {
  formatFollowupPersonEmail,
  formatFollowupPersonName,
} from "@/components/followup/followupDisplay";

type FollowupPersonCellProps = {
  person: FollowupPersonRef | string | null | undefined;
};

const FollowupPersonCell = ({ person }: FollowupPersonCellProps) => {
  const name = formatFollowupPersonName(person);
  const email = formatFollowupPersonEmail(person);

  return (
    <div className="min-w-[8rem]">
      <div className="text-xs text-black whitespace-nowrap">{name}</div>
      {email && (
        <div className="text-[10px] text-black/50 whitespace-nowrap">{email}</div>
      )}
    </div>
  );
};

export default FollowupPersonCell;
