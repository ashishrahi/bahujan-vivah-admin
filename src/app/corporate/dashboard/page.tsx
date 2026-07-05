"use client";

import Wrapper from "@/components/common/Wrapper";
import BarChart from "@/components/charts/Barchart";
import PieChart from "@/components/charts/Piechart";
import LineChart from "@/components/charts/Linechart";
import AuthGuard from "../../../components/AuthGuard";
import SalesData from "@/components/dashboard/SalesData";
import TherapistData from "@/components/dashboard/TherapistData";

const Dashboard: React.FC = () => {
  return (
    <AuthGuard>
      <Wrapper>
        <SalesData />
        <div className="text-3xl font-semibold text-primary w-fit">
          <div className="flex flex-col justify-center items-center gap-5">
            <div className="flex-1 w-full">
              <LineChart />
            </div>
            <div className="flex-1">
              <BarChart />
            </div>
            <div className="flex-1">
              <PieChart />
            </div>
          </div>
        </div>
        <TherapistData />
      </Wrapper>
    </AuthGuard>
  );
};

export default Dashboard;
