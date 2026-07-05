type FollowupStatCardProps = {
  label: string;
  value?: number;
  displayValue?: string;
};

const FollowupStatCard = ({
  label,
  value = 0,
  displayValue,
}: FollowupStatCardProps) => {
  return (
    <div className="bg-primary/10 p-2 rounded-lg shadow-md mb-5">
      <div className="flex justify-between items-center">
        <p className="text-sm font-semibold text-gray-600">{label}</p>
      </div>
      <div className="my-2">
        <p className="text-xl font-bold text-primary">
          {displayValue ?? value.toLocaleString("en-IN")}
        </p>
        <p className="text-sm text-gray-500">Total</p>
      </div>
    </div>
  );
};

export default FollowupStatCard;
