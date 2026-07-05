"use client";

import AuthGuard from "@/components/AuthGuard";
import Wrapper from "@/components/common/Wrapper";
import FollowupRules from "@/components/followup/FollowupRules";

const FollowupRulesPage = () => {
  return (
    <AuthGuard>
      <Wrapper>
        <FollowupRules />
      </Wrapper>
    </AuthGuard>
  );
};

export default FollowupRulesPage;
