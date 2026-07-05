"use client";

import AuthGuard from "@/components/AuthGuard";
import Wrapper from "@/components/common/Wrapper";
import FollowupDashboard from "@/components/followup/FollowupDashboard";

const FollowupDashboardPage = () => {
  return (
    <AuthGuard>
      <Wrapper>
        <FollowupDashboard />
      </Wrapper>
    </AuthGuard>
  );
};

export default FollowupDashboardPage;
