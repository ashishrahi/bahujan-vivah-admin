"use client";

import AuthGuard from "@/components/AuthGuard";
import Wrapper from "@/components/common/Wrapper";
import FollowupAnalytics from "@/components/followup/FollowupAnalytics";

const FollowupAnalyticsPage = () => {
  return (
    <AuthGuard>
      <Wrapper>
        <FollowupAnalytics />
      </Wrapper>
    </AuthGuard>
  );
};

export default FollowupAnalyticsPage;
