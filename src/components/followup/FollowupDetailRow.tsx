type FollowupDetailRowProps = {
  label: string;
  value: React.ReactNode;
};

const FollowupDetailRow = ({ label, value }: FollowupDetailRowProps) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-[11rem_1fr] gap-1 sm:gap-3 text-sm">
      <dt className="text-black/60 font-medium font-serif">{label}</dt>
      <dd className="text-black break-all">{value}</dd>
    </div>
  );
};

export default FollowupDetailRow;
