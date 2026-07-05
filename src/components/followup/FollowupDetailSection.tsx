type FollowupDetailSectionProps = {
  title: string;
  children: React.ReactNode;
};

const FollowupDetailSection = ({ title, children }: FollowupDetailSectionProps) => {
  return (
    <section className="space-y-3">
      <h3 className="text-sm font-semibold text-primary font-serif uppercase tracking-wide border-b border-primary/20 pb-1">
        {title}
      </h3>
      <div className="space-y-2">{children}</div>
    </section>
  );
};

export default FollowupDetailSection;
