"use client";

import Wrapper from "@/components/common/Wrapper";
import AuthGuard from "../../components/AuthGuard";
import BarChart from "@/components/charts/Barchart";
import PieChart from "@/components/charts/Piechart";
import LineChart from "@/components/charts/Linechart";
// import RadarChart from "@/components/charts/Radarchart";
// import MixedChart from "@/components/charts/Mixedchart";
import SalesData from "@/components/dashboard/SalesData";
import TherapistData from "@/components/dashboard/TherapistData";
// import BubbleChart from "@/components/charts/Bubblechart";
// import ScatterChart from "@/components/charts/Scatterchart";
// import DoughnutChart from "@/components/charts/Doughnutchart";
// import HorizontalBarChart from "@/components/charts/Horizontal";
// import PolarAreaChart from "@/components/charts/PolarAreachart";
// import MultiAxisLineChart from "@/components/charts/MultiAxischart";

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
