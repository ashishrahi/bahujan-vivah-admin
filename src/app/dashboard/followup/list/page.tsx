"use client";

import AuthGuard from "@/components/AuthGuard";
import Wrapper from "@/components/common/Wrapper";
import FollowupList from "@/components/followup/FollowupList";

const FollowupListPage = () => {
  return (
    <AuthGuard>
      <Wrapper>
        <FollowupList />
      </Wrapper>
    </AuthGuard>
  );
};

export default FollowupListPage;
