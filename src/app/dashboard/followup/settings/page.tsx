"use client";

import AuthGuard from "@/components/AuthGuard";
import Wrapper from "@/components/common/Wrapper";
import FollowupSettings from "@/components/followup/FollowupSettings";

const FollowupSettingsPage = () => {
  return (
    <AuthGuard>
      <Wrapper>
        <FollowupSettings />
      </Wrapper>
    </AuthGuard>
  );
};

export default FollowupSettingsPage;
